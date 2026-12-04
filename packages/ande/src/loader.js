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

  /**
   * @param {object} deps
   * @param {object} deps.budget
   * @param {object} deps.stateMachine
   * @param {object} deps.detector
   * @param {function} [deps.fetch]
   * @param {Document} [deps.document]
   */
  function createAssetLoader(deps) {
    const budget = deps.budget;
    const stateMachine = deps.stateMachine;
    const detector = deps.detector;
    const fetchFn = deps.fetch || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    const doc = deps.document || (typeof document !== 'undefined' ? document : null);
    const nowFn = deps.now || function () { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); };

    /** @type {Map<string, { controller: AbortController|null, essential: boolean, category: string }>} */
    const inFlight = new Map();
    const loadedScripts = new Map();
    const loadedStyles = new Map();
    let seq = 0;

    function cancelNonEssential(reason) {
      let cancelled = 0;
      inFlight.forEach(function (entry, id) {
        if (!entry.essential && entry.controller) {
          try { entry.controller.abort(reason || 'ande-downgrade'); } catch (_) {}
          inFlight.delete(id);
          cancelled += 1;
        }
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
     * Fetch a resource (JSON/text/binary) subject to ANDE budget and profile checks.
     * @param {string} url
     * @param {object} [options]
     */
    function request(url, options) {
      const opts = options || {};
      const category = opts.category || 'data';
      const essential = !!opts.essential;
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

      const id = String(++seq);
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      inFlight.set(id, { controller, essential, category });

      const timeoutMs = typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0 ? opts.timeoutMs : 12000;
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
          if (controller && controller.signal && controller.signal.aborted) {
            const abortErr = new Error('Aborted');
            abortErr.name = 'AbortError';
            throw abortErr;
          }
          return fetchFn(url, fetchOpts);
        })
        .then(function (response) {
          if (!response || !response.ok) {
            throw new Error('HTTP ' + (response ? response.status : 'error') + ' for ' + url);
          }
          const contentLength = Number(response.headers && response.headers.get ? response.headers.get('content-length') : 0) || 0;
          const reader = opts.responseType === 'text'
            ? response.text()
            : opts.responseType === 'arrayBuffer'
              ? response.arrayBuffer()
              : response.json();
          return reader.then(function (data) {
            clearTimeout(timer);
            inFlight.delete(id);
            const durationMs = Math.max(0.5, nowFn() - start);
            const rawBytes = typeof data === 'string'
              ? data.length
              : (data && typeof data.byteLength === 'number')
                ? data.byteLength
                : JSON.stringify(data).length;
            const encodedBytes = contentLength > 0 ? contentLength : rawBytes;
            budget.recordTransfer(category, { encodedBytes, rawBytes });
            const sample = detector.recordSuccess(encodedBytes, durationMs, null);
            if (sample) stateMachine.ingestSample(sample);
            return data;
          });
        })
        .catch(function (err) {
          clearTimeout(timer);
          inFlight.delete(id);
          // Do not penalize network reliability for intentional downgrade cancellations
          if (err && err.name === 'AbortError' && !timedOut) {
            throw err;
          }
          detector.recordFailure(timedOut);
          stateMachine.ingestSample({ failed: true, timedOut });
          throw err;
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
      getInFlightCount: function () { return inFlight.size; }
    };
  }

  return Object.freeze({ createAssetLoader });
});
