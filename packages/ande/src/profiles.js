/**
 * @fileoverview ANDE profile definitions, heuristic thresholds, and capability policies.
 * Dependency-free, ES2015-compatible, usable in browser and Node.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ANDE_PROFILES = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** @type {readonly string[]} */
  const PROFILE_ORDER = Object.freeze([
    'ULTRA_LITE',
    'LITE',
    'STANDARD',
    'ENHANCED',
    'FULL'
  ]);

  const PROFILE_INDEX = Object.freeze({
    ULTRA_LITE: 0,
    LITE: 1,
    STANDARD: 2,
    ENHANCED: 3,
    FULL: 4
  });

  /**
   * Default heuristic thresholds (Kbps) and per-profile resource budgets.
   * Thresholds are configurable heuristics, not guarantees of physical hardware.
   */
  const PROFILES = Object.freeze({
    ULTRA_LITE: Object.freeze({
      id: 'ULTRA_LITE',
      slug: 'ultra-lite',
      minKbps: 0,
      maxKbps: 128,
      budgetEncodedBytes: 5 * 1024,
      budgetRawBytes: 16 * 1024,
      allow: Object.freeze({
        html: true,
        css: false,
        essentialScript: false,
        nonessentialScript: false,
        image: false,
        font: false,
        audio: false,
        motion3d: false,
        searchIndex: false,
        historicalData: false,
        prefetch: false
      })
    }),
    LITE: Object.freeze({
      id: 'LITE',
      slug: 'lite',
      minKbps: 128,
      maxKbps: 512,
      budgetEncodedBytes: 20 * 1024,
      budgetRawBytes: 64 * 1024,
      allow: Object.freeze({
        html: true,
        css: true,
        essentialScript: true,
        nonessentialScript: false,
        image: false,
        font: false,
        audio: false,
        motion3d: false,
        searchIndex: false,
        historicalData: false,
        prefetch: false
      })
    }),
    STANDARD: Object.freeze({
      id: 'STANDARD',
      slug: 'standard',
      minKbps: 512,
      maxKbps: 5000,
      budgetEncodedBytes: 100 * 1024,
      budgetRawBytes: 320 * 1024,
      allow: Object.freeze({
        html: true,
        css: true,
        essentialScript: true,
        nonessentialScript: true,
        image: true,
        font: false,
        audio: false,
        motion3d: false,
        searchIndex: true,
        historicalData: false,
        prefetch: false
      })
    }),
    ENHANCED: Object.freeze({
      id: 'ENHANCED',
      slug: 'enhanced',
      minKbps: 5000,
      maxKbps: 20000,
      budgetEncodedBytes: 300 * 1024,
      budgetRawBytes: 900 * 1024,
      allow: Object.freeze({
        html: true,
        css: true,
        essentialScript: true,
        nonessentialScript: true,
        image: true,
        font: true,
        audio: true,
        motion3d: true,
        searchIndex: true,
        historicalData: true,
        prefetch: false
      })
    }),
    FULL: Object.freeze({
      id: 'FULL',
      slug: 'full',
      minKbps: 20000,
      maxKbps: Infinity,
      budgetEncodedBytes: Infinity,
      budgetRawBytes: Infinity,
      allow: Object.freeze({
        html: true,
        css: true,
        essentialScript: true,
        nonessentialScript: true,
        image: true,
        font: true,
        audio: true,
        motion3d: true,
        searchIndex: true,
        historicalData: true,
        prefetch: true
      })
    })
  });

  /**
   * Normalize user or query string mode names to canonical profile or AUTO.
   * @param {string|null|undefined} input
   * @returns {string|null}
   */
  function normalizeMode(input) {
    if (typeof input !== 'string') return null;
    const cleaned = input.trim().toUpperCase().replace(/-/g, '_');
    if (cleaned === 'AUTO') return 'AUTO';
    if (cleaned === 'ULTRALITE') return 'ULTRA_LITE';
    if (Object.prototype.hasOwnProperty.call(PROFILES, cleaned)) return cleaned;
    return null;
  }

  /**
   * Classify a bandwidth estimate (Kbps) and RTT (ms) into a profile ID.
   * High RTT (> 1200ms) caps classification at LITE; > 2500ms caps at ULTRA_LITE.
   * @param {number} kbps
   * @param {number|null|undefined} rttMs
   * @param {object} [thresholds]
   * @returns {string}
   */
  function classifyBandwidth(kbps, rttMs, thresholds) {
    const t = thresholds || {};
    const ultraMax = typeof t.ultraLiteMaxKbps === 'number' ? t.ultraLiteMaxKbps : 128;
    const liteMax = typeof t.liteMaxKbps === 'number' ? t.liteMaxKbps : 512;
    const stdMax = typeof t.standardMaxKbps === 'number' ? t.standardMaxKbps : 5000;
    const enhMax = typeof t.enhancedMaxKbps === 'number' ? t.enhancedMaxKbps : 20000;

    let profile = 'LITE';
    if (!Number.isFinite(kbps) || kbps < 0) {
      profile = 'LITE';
    } else if (kbps < ultraMax) {
      profile = 'ULTRA_LITE';
    } else if (kbps < liteMax) {
      profile = 'LITE';
    } else if (kbps < stdMax) {
      profile = 'STANDARD';
    } else if (kbps < enhMax) {
      profile = 'ENHANCED';
    } else {
      profile = 'FULL';
    }

    if (typeof rttMs === 'number' && Number.isFinite(rttMs) && rttMs > 0) {
      if (rttMs >= 2500) {
        profile = 'ULTRA_LITE';
      } else if (rttMs >= 1200 && PROFILE_INDEX[profile] > PROFILE_INDEX.LITE) {
        profile = 'LITE';
      } else if (rttMs >= 600 && PROFILE_INDEX[profile] > PROFILE_INDEX.STANDARD) {
        profile = 'STANDARD';
      }
    }
    return profile;
  }

  /**
   * Return the lower (more conservative) of two profiles.
   * @param {string} a
   * @param {string} b
   * @returns {string}
   */
  function minProfile(a, b) {
    const ia = Object.prototype.hasOwnProperty.call(PROFILE_INDEX, a) ? PROFILE_INDEX[a] : 1;
    const ib = Object.prototype.hasOwnProperty.call(PROFILE_INDEX, b) ? PROFILE_INDEX[b] : 1;
    return PROFILE_ORDER[Math.min(ia, ib)];
  }

  /**
   * Step a profile down by n levels (minimum ULTRA_LITE).
   * @param {string} profile
   * @param {number} [steps=1]
   * @returns {string}
   */
  function stepDown(profile, steps) {
    const n = typeof steps === 'number' && steps > 0 ? steps : 1;
    const idx = Object.prototype.hasOwnProperty.call(PROFILE_INDEX, profile) ? PROFILE_INDEX[profile] : 1;
    return PROFILE_ORDER[Math.max(0, idx - n)];
  }

  /**
   * Step a profile up by n levels (maximum FULL).
   * @param {string} profile
   * @param {number} [steps=1]
   * @returns {string}
   */
  function stepUp(profile, steps) {
    const n = typeof steps === 'number' && steps > 0 ? steps : 1;
    const idx = Object.prototype.hasOwnProperty.call(PROFILE_INDEX, profile) ? PROFILE_INDEX[profile] : 1;
    return PROFILE_ORDER[Math.min(PROFILE_ORDER.length - 1, idx + n)];
  }

  return Object.freeze({
    PROFILE_ORDER,
    PROFILE_INDEX,
    PROFILES,
    normalizeMode,
    classifyBandwidth,
    minProfile,
    stepDown,
    stepUp
  });
});
