/**
 * @fileoverview ANDE Multi-Signal Network Detector.
 * Feature-detects navigator.connection, Save-Data, PerformanceResourceTiming,
 * request failure/timeout rates, and online/offline events without browser-brand assumptions.
 * Keeps network classification strictly separate from device rendering capability.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ANDE_DETECTOR = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EFFECTIVE_TYPE_KBPS = Object.freeze({
    'slow-2g': 50,
    '2g': 150,
    '3g': 1500,
    '4g': 10000
  });

  /**
   * Validate whether a PerformanceResourceTiming entry is usable for throughput estimation.
   * Excludes cache hits (transferSize === 0), service worker cache responses,
   * invalid/zero durations, and tiny unrepresentative payloads (< 512 bytes).
   * @param {object} entry
   * @param {string} [origin]
   * @returns {{ valid: boolean, reason?: string, kbps?: number, bytes?: number, durationMs?: number }}
   */
  function evaluateTimingEntry(entry, origin) {
    if (!entry || typeof entry !== 'object') {
      return { valid: false, reason: 'missing-entry' };
    }
    // Same-origin filter if origin provided
    if (origin && typeof entry.name === 'string' && entry.name.indexOf(origin) !== 0) {
      return { valid: false, reason: 'cross-origin' };
    }
    // Exclude service-worker cache hits
    if (typeof entry.workerStart === 'number' && entry.workerStart > 0 && (!entry.transferSize || entry.transferSize === 0)) {
      return { valid: false, reason: 'sw-cache-hit' };
    }
    // Exclude HTTP cache hits (transferSize === 0)
    const transferSize = typeof entry.transferSize === 'number' ? entry.transferSize : 0;
    if (transferSize <= 0) {
      return { valid: false, reason: 'cache-hit-or-unknown-size' };
    }
    // Exclude tiny unrepresentative transfers
    if (transferSize < 512) {
      return { valid: false, reason: 'sample-too-small' };
    }
    // Compute network transfer duration (prefer responseEnd - responseStart or requestStart)
    let durationMs = 0;
    if (typeof entry.responseEnd === 'number' && typeof entry.requestStart === 'number' && entry.responseEnd > entry.requestStart) {
      durationMs = entry.responseEnd - entry.requestStart;
    } else if (typeof entry.duration === 'number' && entry.duration > 0) {
      durationMs = entry.duration;
    }
    if (!Number.isFinite(durationMs) || durationMs <= 0.5) {
      return { valid: false, reason: 'invalid-duration' };
    }
    // Exclude suspiciously instant local memory cache artifacts (> 10 Gbps on small file)
    const kbps = (transferSize * 8) / durationMs; // bytes * 8 / ms === kbps
    if (!Number.isFinite(kbps) || kbps <= 0 || kbps > 10000000) {
      return { valid: false, reason: 'unrealistic-throughput' };
    }
    const rttMs = (typeof entry.responseStart === 'number' && typeof entry.requestStart === 'number' && entry.responseStart >= entry.requestStart)
      ? (entry.responseStart - entry.requestStart)
      : null;

    return {
      valid: true,
      kbps,
      bytes: transferSize,
      durationMs,
      rttMs
    };
  }

  /**
   * Create a network detector instance.
   * @param {object} [env] Optional injected environment for testing.
   */
  function createDetector(env) {
    const e = env || {};
    const nav = typeof e.navigator !== 'undefined' ? e.navigator : (typeof navigator !== 'undefined' ? navigator : {});
    const perf = typeof e.performance !== 'undefined' ? e.performance : (typeof performance !== 'undefined' ? performance : null);
    const win = typeof e.window !== 'undefined' ? e.window : (typeof window !== 'undefined' ? window : null);
    const doc = typeof e.document !== 'undefined' ? e.document : (typeof document !== 'undefined' ? document : null);
    const origin = typeof e.origin === 'string'
      ? e.origin
      : (typeof location !== 'undefined' && location.origin ? location.origin : '');

    let totalRequests = 0;
    let failedRequests = 0;
    let timeoutRequests = 0;
    let consecutiveFailures = 0;
    const seenTimingNames = new Set();

    function getConnection() {
      return nav.connection || nav.mozConnection || nav.webkitConnection || null;
    }

    function detectSaveData() {
      const conn = getConnection();
      if (conn && conn.saveData === true) return true;
      // Optional server-injected Save-Data meta hint (e.g. <meta name="ande-save-data" content="on">)
      if (doc && typeof doc.querySelector === 'function') {
        try {
          const meta = doc.querySelector('meta[name="ande-save-data"]');
          if (meta && String(meta.getAttribute('content') || '').toLowerCase() === 'on') return true;
        } catch (_) {}
      }
      if (e.saveDataHeader === true || e.saveDataHeader === 'on') return true;
      return false;
    }

    function isOnline() {
      if (typeof nav.onLine === 'boolean') return nav.onLine;
      return true;
    }

    /**
     * Read Navigator Network Information API signals via feature detection.
     * Never interprets missing API support as evidence of a fast connection.
     */
    function readConnectionApi() {
      const conn = getConnection();
      const saveData = detectSaveData();
      if (!conn) {
        return {
          supported: false,
          saveData,
          effectiveType: null,
          downlinkKbps: null,
          rttMs: null,
          estimatedKbps: null,
          confidence: 0
        };
      }
      const effectiveType = typeof conn.effectiveType === 'string' ? conn.effectiveType : null;
      const downlinkMbps = typeof conn.downlink === 'number' && Number.isFinite(conn.downlink) && conn.downlink > 0
        ? conn.downlink
        : null;
      const rttMs = typeof conn.rtt === 'number' && Number.isFinite(conn.rtt) && conn.rtt > 0
        ? conn.rtt
        : null;

      let estimatedKbps = null;
      let confidence = 0;
      if (downlinkMbps !== null) {
        estimatedKbps = downlinkMbps * 1000;
        // Note: Chromium caps downlink at 10 Mbps; treat as moderate confidence
        confidence = 0.55;
      } else if (effectiveType && Object.prototype.hasOwnProperty.call(EFFECTIVE_TYPE_KBPS, effectiveType)) {
        estimatedKbps = EFFECTIVE_TYPE_KBPS[effectiveType];
        confidence = 0.35;
      }
      return {
        supported: true,
        saveData,
        effectiveType,
        downlinkKbps: downlinkMbps !== null ? downlinkMbps * 1000 : null,
        rttMs,
        estimatedKbps,
        confidence
      };
    }

    /**
     * Passively collect newly observed valid PerformanceResourceTiming samples.
     */
    function collectPassiveSamples() {
      if (!perf || typeof perf.getEntriesByType !== 'function') return [];
      let entries = [];
      try {
        entries = perf.getEntriesByType('resource') || [];
      } catch (_) {
        return [];
      }
      const samples = [];
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const key = String(entry.name || '') + '@' + String(entry.startTime || 0);
        if (seenTimingNames.has(key)) continue;
        seenTimingNames.add(key);
        const evaluated = evaluateTimingEntry(entry, origin);
        if (evaluated.valid) {
          // Larger transfers give higher confidence than tiny ones
          const sizeConfidence = Math.min(0.75, 0.25 + Math.log2(Math.max(1, evaluated.bytes / 1024)) * 0.1);
          samples.push({
            source: 'resource-timing',
            kbps: evaluated.kbps,
            rttMs: evaluated.rttMs,
            bytes: evaluated.bytes,
            durationMs: evaluated.durationMs,
            confidence: sizeConfidence
          });
        }
      }
      return samples;
    }

    function recordSuccess(bytes, durationMs, rttMs) {
      totalRequests += 1;
      consecutiveFailures = 0;
      if (typeof bytes === 'number' && bytes >= 512 && typeof durationMs === 'number' && durationMs > 0.5) {
        const kbps = (bytes * 8) / durationMs;
        if (Number.isFinite(kbps) && kbps > 0 && kbps < 10000000) {
          return {
            source: 'transfer',
            kbps,
            rttMs: typeof rttMs === 'number' && rttMs > 0 ? rttMs : null,
            bytes,
            durationMs,
            confidence: Math.min(0.8, 0.3 + Math.log2(Math.max(1, bytes / 1024)) * 0.1)
          };
        }
      }
      return null;
    }

    function recordFailure(isTimeout) {
      totalRequests += 1;
      failedRequests += 1;
      if (isTimeout) timeoutRequests += 1;
      consecutiveFailures += 1;
      return getReliability();
    }

    function getReliability() {
      return {
        totalRequests,
        failedRequests,
        timeoutRequests,
        consecutiveFailures,
        failureRate: totalRequests > 0 ? failedRequests / totalRequests : 0
      };
    }

    /**
     * Device rendering hints kept strictly separate from network classification.
     */
    function getDeviceHints() {
      return {
        hardwareConcurrency: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
        deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
        reducedMotion: !!(win && win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches)
      };
    }

    /**
     * Subscribe to browser online/offline and connection change events.
     * @param {function(object): void} listener
     * @returns {function(): void} unsubscribe
     */
    function subscribe(listener) {
      const cleanups = [];
      const conn = getConnection();
      if (conn && typeof conn.addEventListener === 'function') {
        const onConn = function () { listener({ type: 'connection-change', api: readConnectionApi() }); };
        conn.addEventListener('change', onConn);
        cleanups.push(function () { conn.removeEventListener('change', onConn); });
      }
      if (win && typeof win.addEventListener === 'function') {
        const onOnline = function () { listener({ type: 'online', online: true }); };
        const onOffline = function () { listener({ type: 'offline', online: false }); };
        win.addEventListener('online', onOnline);
        win.addEventListener('offline', onOffline);
        cleanups.push(function () {
          win.removeEventListener('online', onOnline);
          win.removeEventListener('offline', onOffline);
        });
      }
      return function unsubscribe() {
        for (let i = 0; i < cleanups.length; i++) {
          try { cleanups[i](); } catch (_) {}
        }
      };
    }

    return {
      isOnline,
      detectSaveData,
      readConnectionApi,
      collectPassiveSamples,
      evaluateTimingEntry,
      recordSuccess,
      recordFailure,
      getReliability,
      getDeviceHints,
      subscribe
    };
  }

  return Object.freeze({ createDetector, evaluateTimingEntry });
});
