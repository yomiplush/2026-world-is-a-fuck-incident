/**
 * @fileoverview ANDE Same-Origin Micro Probe.
 * Strict 1-4 KB same-origin payload, no tracking parameters, no external hosts,
 * no continuous polling, AbortController timeout, cooldown, and Save-Data / ULTRA_LITE guards.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ANDE_PROBE = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MIN_PAYLOAD_BYTES = 1024;
  const MAX_PAYLOAD_BYTES = 4096;

  /**
   * Ensure probe URL is strictly same-origin and contains no query/tracking parameters.
   * @param {string} url
   * @param {string} [baseOrigin]
   * @returns {boolean}
   */
  function isSafeSameOriginProbeUrl(url, baseOrigin) {
    if (typeof url !== 'string' || !url.trim()) return false;
    // Reject tracking query params or fragments
    if (url.indexOf('?') !== -1 || url.indexOf('#') !== -1) return false;
    // Relative path starting with / (not //)
    if (url.charAt(0) === '/' && url.charAt(1) !== '/') return true;
    if (url.indexOf('./') === 0) return true;
    if (baseOrigin && typeof URL === 'function') {
      try {
        const parsed = new URL(url, baseOrigin);
        return parsed.origin === baseOrigin && !parsed.search && !parsed.hash;
      } catch (_) {
        return false;
      }
    }
    return false;
  }

  /**
   * Create a micro-probe controller.
   * @param {object} [options]
   */
  function createMicroProbe(options) {
    const opts = options || {};
    const url = opts.url || '/probe/2k.txt';
    const maxBytes = Math.min(MAX_PAYLOAD_BYTES, Math.max(MIN_PAYLOAD_BYTES, opts.maxBytes || 2048));
    const timeoutMs = typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0 ? opts.timeoutMs : 4000;
    const cooldownMs = typeof opts.cooldownMs === 'number' && opts.cooldownMs >= 0 ? opts.cooldownMs : 30000;
    const fetchFn = opts.fetch || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    const nowFn = opts.now || function () { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); };
    const clockFn = opts.clock || function () { return Date.now(); };
    const origin = opts.origin || (typeof location !== 'undefined' ? location.origin : '');

    let lastProbeAt = -Infinity;
    let inFlightController = null;

    function abort() {
      if (inFlightController) {
        try { inFlightController.abort(); } catch (_) {}
        inFlightController = null;
      }
    }

    /**
     * Run a single same-origin micro probe if policy permits.
     * Never escalates directly to ENHANCED/FULL on its own (confidence capped at 0.45, maxProfile STANDARD).
     * @param {{ saveData?: boolean, manualMode?: string, online?: boolean }} context
     * @returns {Promise<object>}
     */
    function run(context) {
      const ctx = context || {};
      if (ctx.online === false) {
        return Promise.resolve({ skipped: true, reason: 'offline' });
      }
      if (ctx.saveData) {
        return Promise.resolve({ skipped: true, reason: 'save-data-enabled' });
      }
      if (ctx.manualMode && ctx.manualMode !== 'AUTO') {
        return Promise.resolve({ skipped: true, reason: 'manual-mode-active' });
      }
      if (!isSafeSameOriginProbeUrl(url, origin)) {
        return Promise.resolve({ skipped: true, reason: 'unsafe-probe-url' });
      }
      if (!fetchFn) {
        return Promise.resolve({ skipped: true, reason: 'fetch-unavailable' });
      }
      const nowClock = clockFn();
      if (nowClock - lastProbeAt < cooldownMs) {
        return Promise.resolve({ skipped: true, reason: 'cooldown-active' });
      }
      if (inFlightController) {
        return Promise.resolve({ skipped: true, reason: 'probe-in-flight' });
      }

      lastProbeAt = nowClock;
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      inFlightController = controller;
      let timedOut = false;
      const timer = setTimeout(function () {
        timedOut = true;
        if (controller) {
          try { controller.abort(); } catch (_) {}
        }
      }, timeoutMs);

      const start = nowFn();
      const fetchOptions = {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error'
      };
      if (controller) fetchOptions.signal = controller.signal;

      return Promise.resolve()
        .then(function () { return fetchFn(url, fetchOptions); })
        .then(function (response) {
          if (!response || !response.ok) {
            throw new Error('Probe HTTP error: ' + (response ? response.status : 'unknown'));
          }
          return response.arrayBuffer();
        })
        .then(function (buffer) {
          clearTimeout(timer);
          inFlightController = null;
          const durationMs = Math.max(0.5, nowFn() - start);
          const bytes = buffer ? buffer.byteLength : 0;
          if (bytes < 256 || bytes > maxBytes) {
            return { skipped: true, reason: bytes > maxBytes ? 'payload-exceeds-limit' : 'payload-too-small', bytes };
          }
          const kbps = (bytes * 8) / durationMs;
          // A tiny 1-4KB sample has inherent RTT/TCP-slow-start noise:
          // cap confidence at 0.45 and maxProfile at STANDARD so it never triggers FULL alone.
          return {
            skipped: false,
            source: 'micro-probe',
            bytes,
            durationMs,
            kbps,
            rttMs: durationMs,
            confidence: 0.45,
            maxProfile: 'STANDARD'
          };
        })
        .catch(function (err) {
          clearTimeout(timer);
          inFlightController = null;
          return {
            skipped: false,
            failed: true,
            timedOut: timedOut || (err && err.name === 'AbortError'),
            error: err ? String(err.message || err) : 'probe-failed'
          };
        });
    }

    return {
      run,
      abort,
      isSafeSameOriginProbeUrl
    };
  }

  return Object.freeze({ createMicroProbe, isSafeSameOriginProbeUrl });
});
