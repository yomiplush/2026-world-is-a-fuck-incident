/**
 * @fileoverview ANDE Network Budget Manager.
 * Enforces explicit per-profile resource budgets and tracks compressed/uncompressed bytes separately.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./profiles.js'));
  } else {
    root.ANDE_BUDGET = factory(root.ANDE_PROFILES);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Profiles) {
  'use strict';

  /**
   * Create a budget manager bound to a profile getter.
   * @param {object} [options]
   * @param {function(): string} [options.getProfile]
   * @param {object} [options.overrides]
   */
  function createBudgetManager(options) {
    const opts = options || {};
    const getProfile = typeof opts.getProfile === 'function' ? opts.getProfile : function () { return 'LITE'; };
    const overrides = opts.overrides || {};

    let spentEncodedBytes = 0;
    let spentRawBytes = 0;
    const byCategory = Object.create(null);

    function profileSpec(profileId) {
      const id = profileId || getProfile();
      const base = Profiles.PROFILES[id] || Profiles.PROFILES.LITE;
      const custom = overrides[id];
      if (!custom) return base;
      return {
        id: base.id,
        budgetEncodedBytes: typeof custom.budgetEncodedBytes === 'number' ? custom.budgetEncodedBytes : base.budgetEncodedBytes,
        budgetRawBytes: typeof custom.budgetRawBytes === 'number' ? custom.budgetRawBytes : base.budgetRawBytes,
        allow: Object.assign({}, base.allow, custom.allow || {})
      };
    }

    /**
     * Check whether an asset of a given category and estimated size is permitted.
     * @param {string} category
     * @param {{ encodedBytes?: number, rawBytes?: number, explicitUserAction?: boolean }} [meta]
     */
    function canLoad(category, meta) {
      const spec = profileSpec();
      const info = meta || {};
      const estEncoded = typeof info.encodedBytes === 'number' && info.encodedBytes > 0 ? info.encodedBytes : 0;
      const estRaw = typeof info.rawBytes === 'number' && info.rawBytes > 0 ? info.rawBytes : 0;

      // ULTRA_LITE strictly forbids optional asset classes regardless of remaining bytes.
      if (spec.id === 'ULTRA_LITE' && category !== 'html') {
        return {
          allowed: false,
          reason: 'profile-disallows-category',
          profile: spec.id,
          remainingEncodedBytes: Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
          remainingRawBytes: Math.max(0, spec.budgetRawBytes - spentRawBytes)
        };
      }

      if (spec.allow[category] === false) {
        // Explicit user opt-in may load on-demand assets only in STANDARD+ unless ULTRA_LITE.
        if (!(info.explicitUserAction && spec.id !== 'ULTRA_LITE' && spec.id !== 'LITE')) {
          return {
            allowed: false,
            reason: 'profile-disallows-category',
            profile: spec.id,
            remainingEncodedBytes: Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
            remainingRawBytes: Math.max(0, spec.budgetRawBytes - spentRawBytes)
          };
        }
      }

      // Demand-driven FULL or explicit user action bypasses initial route byte cap.
      if (spec.budgetEncodedBytes === Infinity || info.explicitUserAction) {
        return {
          allowed: true,
          reason: info.explicitUserAction ? 'explicit-user-action' : 'within-budget',
          profile: spec.id,
          remainingEncodedBytes: spec.budgetEncodedBytes === Infinity ? Infinity : Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
          remainingRawBytes: spec.budgetRawBytes === Infinity ? Infinity : Math.max(0, spec.budgetRawBytes - spentRawBytes)
        };
      }

      const overEncoded = estEncoded > 0 && (spentEncodedBytes + estEncoded) > spec.budgetEncodedBytes;
      const overRaw = estRaw > 0 && (spentRawBytes + estRaw) > spec.budgetRawBytes;
      if (overEncoded || overRaw) {
        return {
          allowed: false,
          reason: overEncoded ? 'encoded-budget-exceeded' : 'raw-budget-exceeded',
          profile: spec.id,
          remainingEncodedBytes: Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
          remainingRawBytes: Math.max(0, spec.budgetRawBytes - spentRawBytes)
        };
      }

      return {
        allowed: true,
        reason: 'within-budget',
        profile: spec.id,
        remainingEncodedBytes: Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
        remainingRawBytes: Math.max(0, spec.budgetRawBytes - spentRawBytes)
      };
    }

    /**
     * Record a completed transfer's compressed and uncompressed byte sizes.
     * @param {string} category
     * @param {{ encodedBytes?: number, rawBytes?: number }} sizes
     */
    function recordTransfer(category, sizes) {
      const s = sizes || {};
      const enc = typeof s.encodedBytes === 'number' && Number.isFinite(s.encodedBytes) && s.encodedBytes >= 0 ? s.encodedBytes : 0;
      const raw = typeof s.rawBytes === 'number' && Number.isFinite(s.rawBytes) && s.rawBytes >= 0 ? s.rawBytes : 0;
      spentEncodedBytes += enc;
      spentRawBytes += raw;
      if (!byCategory[category]) {
        byCategory[category] = { encodedBytes: 0, rawBytes: 0, count: 0 };
      }
      byCategory[category].encodedBytes += enc;
      byCategory[category].rawBytes += raw;
      byCategory[category].count += 1;
    }

    function getSummary() {
      const spec = profileSpec();
      const categories = {};
      for (const key in byCategory) {
        categories[key] = Object.assign({}, byCategory[key]);
      }
      return {
        profile: spec.id,
        budgetEncodedBytes: spec.budgetEncodedBytes,
        budgetRawBytes: spec.budgetRawBytes,
        spentEncodedBytes,
        spentRawBytes,
        remainingEncodedBytes: spec.budgetEncodedBytes === Infinity ? Infinity : Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes),
        remainingRawBytes: spec.budgetRawBytes === Infinity ? Infinity : Math.max(0, spec.budgetRawBytes - spentRawBytes),
        categories
      };
    }

    function reset() {
      spentEncodedBytes = 0;
      spentRawBytes = 0;
      for (const key in byCategory) delete byCategory[key];
    }

    return {
      canLoad,
      recordTransfer,
      getSummary,
      reset
    };
  }

  return Object.freeze({ createBudgetManager });
});
