/**
 * @fileoverview ANDE Adaptive Asset Loader.
 * Centralizes optional asset loading, enforces profile budgets,
 * cancels in-flight nonessential requests on downgrade, and feeds real timings back to ANDE.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ANDE_LOADER = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const utf8Encoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;

  /**
   * Exact UTF-8 byte length for a JS string without assuming 1 char === 1 byte.
   * @param {string} str
   * @returns {number}
   */
  function utf8ByteLength(str) {
    if (!str) return 0;
    if (utf8Encoder) return utf8Encoder.encode(str).byteLength;
    let bytes = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff) { bytes += 4; i += 1; }
      else bytes += 3;
    }
    return bytes;
  }

  function createAbortError(message) {
    const err = new Error(message || 'Aborted');
    err.name = 'AbortError';
    return err;
  }

  /**
   * Compose an optional caller-provided AbortSignal into an internal AbortController
   * with full cleanup to prevent listener leaks on older and newer browsers alike.
   */
  function linkExternalSignal(externalSignal, internalController) {
    if (!externalSignal || !internalController) return function () {};
    if (externalSignal.aborted) {
      try { internalController.abort(externalSignal.reason || 'caller-aborted'); } catch (_) {}
      return function () {};
    }
    const onAbort = function () {
      try { internalController.abort(externalSignal.reason || 'caller-aborted'); } catch (_) {}
    };
    if (typeof externalSignal.addEventListener === 'function') {
      externalSignal.addEventListener('abort', onAbort, { once: true });
      return function cleanup() {
        try { externalSignal.removeEventListener('abort', onAbort); } catch (_) {}
      };
    }
    return function () {};
  }

  const PROFILE_TIMEOUT_MS = Object.freeze({
    ULTRA_LITE: 30000,
    LITE: 25000,
    STANDARD: 15000,
    ENHANCED: 12000,
    FULL: 10000
  });

  const PROFILE_CONCURRENCY = Object.freeze({
    ULTRA_LITE: 1,
    LITE: 2,
    STANDARD: 3,
    ENHANCED: 4,
    FULL: 6
  });

  /**
   * @param {object} deps
   * @param {object} deps.budget
   * @param {object} deps.stateMachine
   * @param {object} deps.detector
   * @param {function} [deps.fetch]
   * @param {Document} [deps.document]
   * @param {number} [deps.maxConcurrency]
   */
  function createAssetLoader(deps) {
    const budget = deps.budget;
    const stateMachine = deps.stateMachine;
    const detector = deps.detector;
    const fetchFn = deps.fetch || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    const doc = deps.document || (typeof document !== 'undefined' ? document : null);
    const nowFn = deps.now || function () { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); };
    const fixedConcurrency = typeof deps.maxConcurrency === 'number' && deps.maxConcurrency > 0 ? deps.maxConcurrency : null;

    /** @type {Map<string, { controller: AbortController|null, essential: boolean, category: string, cancelQueued?: function }>} */
    const inFlight = new Map();
    const waitQueue = [];
    let activeCount = 0;
    const loadedScripts = new Map();
    const loadedStyles = new Map();
    let seq = 0;

    function getConcurrencyLimit() {
      if (fixedConcurrency) return fixedConcurrency;
      const profile = stateMachine && typeof stateMachine.getProfile === 'function' ? stateMachine.getProfile() : 'STANDARD';
      return PROFILE_CONCURRENCY[profile] || 3;
    }

    function getDefaultTimeoutMs() {
      const profile = stateMachine && typeof stateMachine.getProfile === 'function' ? stateMachine.getProfile() : 'STANDARD';
      return PROFILE_TIMEOUT_MS[profile] || 15000;
    }

    function pumpQueue() {
      const limit = getConcurrencyLimit();
      while (activeCount < limit && waitQueue.length > 0) {
        const next = waitQueue.shift();
        if (next && !next.cancelled) {
          activeCount += 1;
          next.start();
        }
      }
    }

    function cancelNonEssential(reason) {
      let cancelled = 0;
      inFlight.forEach(function (entry, id) {
        if (!entry.essential) {
          if (entry.cancelQueued) entry.cancelQueued(reason || 'ande-downgrade');
          if (entry.controller) {
            try { entry.controller.abort(reason || 'ande-downgrade'); } catch (_) {}
          }
          inFlight.delete(id);
          cancelled += 1;
        }
      });
      return cancelled;
    }

    function cancelAll(reason) {
      let cancelled = 0;
      inFlight.forEach(function (entry, id) {
        if (entry.cancelQueued) entry.cancelQueued(reason || 'cancel-all');
        if (entry.controller) {
          try { entry.controller.abort(reason || 'cancel-all'); } catch (_) {}
        }
        inFlight.delete(id);
        cancelled += 1;
      });
      return cancelled;
    }

    // Automatically cancel in-flight nonessential downloads on downgrade
    if (stateMachine && typeof stateMachine.subscribe === 'function') {
      stateMachine.subscribe(function (event) {
        if (event && event.type === 'profile-change' && event.direction === 'downgrade') {
          cancelNonEssential('profile-downgrade:' + event.profile);
        }
      });
    }

    /**
     * Fetch a resource (JSON/text/binary) subject to ANDE budget, concurrency, and signal composition.
     * @param {string} url
     * @param {object} [options]
     */
    function request(url, options) {
      const opts = options || {};
      const category = opts.category || 'data';
      const essential = !!opts.essential;
      const externalSignal = opts.signal || (opts.fetchOptions && opts.fetchOptions.signal) || null;

      if (externalSignal && externalSignal.aborted) {
        return Promise.reject(createAbortError('Aborted'));
      }

      const decision = budget.canLoad(category, {
        encodedBytes: opts.estimatedEncodedBytes,
        rawBytes: opts.estimatedRawBytes,
        explicitUserAction: !!opts.explicitUserAction
      });
      if (!decision.allowed) {
        return Promise.reject(Object.assign(new Error('ANDE blocked ' + category + ': ' + decision.reason), {
          code: 'ANDE_BLOCKED',
          decision
        }));
      }
      if (!fetchFn) {
        return Promise.reject(new Error('fetch unavailable'));
      }

      const reservationId = typeof budget.reserve === 'function'
        ? budget.reserve(category, {
            encodedBytes: opts.estimatedEncodedBytes,
            rawBytes: opts.estimatedRawBytes
          })
        : null;

      const id = String(++seq);
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const unlinkExternal = linkExternalSignal(externalSignal, controller);
      const entry = { controller, essential, category, cancelQueued: null };
      inFlight.set(id, entry);

      function releaseAll() {
        unlinkExternal();
        inFlight.delete(id);
        if (reservationId && typeof budget.release === 'function') {
          budget.release(reservationId);
        }
      }

      function executeFetch() {
        const timeoutMs = typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0 ? opts.timeoutMs : getDefaultTimeoutMs();
        let timedOut = false;
        const timer = setTimeout(function () {
          timedOut = true;
          if (controller) {
            try { controller.abort('timeout'); } catch (_) {}
          }
        }, timeoutMs);

        const start = nowFn();
        const fetchOpts = Object.assign({ credentials: 'same-origin' }, opts.fetchOptions || {});
        if (controller) fetchOpts.signal = controller.signal;

        return Promise.resolve()
          .then(function () {
            if ((controller && controller.signal && controller.signal.aborted) || (externalSignal && externalSignal.aborted)) {
              throw createAbortError('Aborted');
            }
            return fetchFn(url, fetchOpts);
          })
          .then(function (response) {
            if (!response || !response.ok) {
              throw new Error('HTTP ' + (response ? response.status : 'error') + ' for ' + url);
            }
            const contentLength = Number(response.headers && response.headers.get ? response.headers.get('content-length') : 0) || 0;
            const responseType = opts.responseType || 'json';

            let bodyPromise;
            if (responseType === 'text') {
              bodyPromise = response.text().then(function (text) {
                return { data: text, rawBytes: utf8ByteLength(text) };
              });
            } else if (responseType === 'arrayBuffer') {
              bodyPromise = response.arrayBuffer().then(function (buf) {
                return { data: buf, rawBytes: buf ? buf.byteLength : 0 };
              });
            } else if (typeof response.text === 'function') {
              // Read text once to compute exact UTF-8 byte length without JSON.stringify reserialization
              bodyPromise = response.text().then(function (text) {
                return { data: JSON.parse(text), rawBytes: utf8ByteLength(text) };
              });
            } else {
              // Mock response fallback with .json() only
              bodyPromise = response.json().then(function (data) {
                const estRaw = typeof opts.estimatedRawBytes === 'number' && opts.estimatedRawBytes > 0 ? opts.estimatedRawBytes : 0;
                return { data, rawBytes: estRaw, estimated: true };
              });
            }

            return bodyPromise.then(function (res) {
              clearTimeout(timer);
              releaseAll();
              activeCount = Math.max(0, activeCount - 1);
              pumpQueue();

              const durationMs = Math.max(0.5, nowFn() - start);
              let cached = false;
              let transferredBytes = contentLength > 0 ? contentLength : res.rawBytes;
              let estimated = !(contentLength > 0) || !!res.estimated;

              if (typeof performance !== 'undefined' && typeof performance.getEntriesByName === 'function') {
                try {
                  const fullUrl = (typeof location !== 'undefined' && location.origin)
                    ? new URL(url, location.origin).href
                    : url;
                  const entries = performance.getEntriesByName(fullUrl, 'resource');
                  const lastEntry = entries && entries.length ? entries[entries.length - 1] : null;
                  if (lastEntry && typeof lastEntry.transferSize === 'number') {
                    if (lastEntry.transferSize === 0 && lastEntry.decodedBodySize > 0) {
                      cached = true;
                      transferredBytes = 0;
                      estimated = false;
                    } else if (lastEntry.transferSize > 0) {
                      transferredBytes = lastEntry.transferSize;
                      estimated = false;
                    }
                  }
                } catch (_) {}
              }

              const encodedBytes = contentLength > 0 ? contentLength : (transferredBytes > 0 ? transferredBytes : res.rawBytes);
              budget.recordTransfer(category, {
                encodedBytes,
                rawBytes: res.rawBytes,
                transferredBytes,
                cached,
                estimated
              });

              // Exclude cached responses from throughput estimation
              if (!cached) {
                const sample = detector.recordSuccess(encodedBytes, durationMs, null);
                if (sample) stateMachine.ingestSample(sample);
              }
              return res.data;
            });
          })
          .catch(function (err) {
            clearTimeout(timer);
            releaseAll();
            activeCount = Math.max(0, activeCount - 1);
            pumpQueue();

            const intentionalCancel = !timedOut && (
              (err && err.name === 'AbortError') ||
              (externalSignal && externalSignal.aborted) ||
              (controller && controller.signal && controller.signal.aborted)
            );
            // Do not penalize network quality for caller cancellation or downgrade cancellation
            if (intentionalCancel) {
              throw (err && err.name === 'AbortError') ? err : createAbortError('Aborted');
            }
            detector.recordFailure(timedOut);
            stateMachine.ingestSample({ failed: true, timedOut });
            throw err;
          });
      }

      if (activeCount < getConcurrencyLimit()) {
        activeCount += 1;
        return executeFetch();
      }

      return new Promise(function (resolve, reject) {
        const queuedItem = {
          cancelled: false,
          start: function () {
            if (queuedItem.cancelled) {
              activeCount = Math.max(0, activeCount - 1);
              pumpQueue();
              return;
            }
            entry.cancelQueued = null;
            executeFetch().then(resolve, reject);
          }
        };
        entry.cancelQueued = function () {
          if (queuedItem.cancelled) return;
          queuedItem.cancelled = true;
          const idx = waitQueue.indexOf(queuedItem);
          if (idx !== -1) waitQueue.splice(idx, 1);
          releaseAll();
          reject(createAbortError('Aborted'));
        };
        if (controller && controller.signal && typeof controller.signal.addEventListener === 'function') {
          controller.signal.addEventListener('abort', function () {
            if (entry.cancelQueued) entry.cancelQueued();
          }, { once: true });
        }
        waitQueue.push(queuedItem);
      });
    }

    /**
     * Load a script tag centrally with profile/budget enforcement.
     */
    function loadScript(url, options) {
      const opts = options || {};
      const category = opts.category || 'nonessentialScript';
      const decision = budget.canLoad(category, {
        encodedBytes: opts.estimatedEncodedBytes,
        rawBytes: opts.estimatedRawBytes,
        explicitUserAction: !!opts.explicitUserAction
      });
      if (!decision.allowed) {
        return Promise.reject(Object.assign(new Error('ANDE blocked script ' + url + ': ' + decision.reason), {
          code: 'ANDE_BLOCKED',
          decision
        }));
      }
      if (loadedScripts.has(url)) return loadedScripts.get(url);
      if (!doc) return Promise.reject(new Error('document unavailable'));

      const start = nowFn();
      const promise = new Promise(function (resolve, reject) {
        const s = doc.createElement('script');
        s.src = url;
        s.async = opts.async !== false;
        s.onload = function () {
          const durationMs = Math.max(0.5, nowFn() - start);
          if (opts.estimatedEncodedBytes) {
            budget.recordTransfer(category, {
              encodedBytes: opts.estimatedEncodedBytes,
              rawBytes: opts.estimatedRawBytes || opts.estimatedEncodedBytes
            });
            const sample = detector.recordSuccess(opts.estimatedEncodedBytes, durationMs, null);
            if (sample) stateMachine.ingestSample(sample);
          }
          resolve();
        };
        s.onerror = function () {
          loadedScripts.delete(url);
          detector.recordFailure(false);
          stateMachine.ingestSample({ failed: true, timedOut: false });
          reject(new Error('Failed to load script ' + url));
        };
        doc.head.appendChild(s);
      });
      loadedScripts.set(url, promise);
      return promise;
    }

    /**
     * Load a stylesheet centrally with profile/budget enforcement.
     */
    function loadStyle(url, options) {
      const opts = options || {};
      const category = opts.category || 'css';
      const decision = budget.canLoad(category, {
        encodedBytes: opts.estimatedEncodedBytes,
        rawBytes: opts.estimatedRawBytes,
        explicitUserAction: !!opts.explicitUserAction
      });
      if (!decision.allowed) {
        return Promise.reject(Object.assign(new Error('ANDE blocked stylesheet ' + url + ': ' + decision.reason), {
          code: 'ANDE_BLOCKED',
          decision
        }));
      }
      if (loadedStyles.has(url)) return loadedStyles.get(url);
      if (!doc) return Promise.reject(new Error('document unavailable'));

      const promise = new Promise(function (resolve, reject) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.onload = function () { resolve(); };
        link.onerror = function () {
          loadedStyles.delete(url);
          reject(new Error('Failed to load stylesheet ' + url));
        };
        doc.head.appendChild(link);
      });
      loadedStyles.set(url, promise);
      return promise;
    }

    return {
      request,
      loadScript,
      loadStyle,
      cancelNonEssential,
      cancelAll,
      getInFlightCount: function () { return inFlight.size; }
    };
  }

  return Object.freeze({ createAssetLoader, utf8ByteLength, linkExternalSignal });
});
