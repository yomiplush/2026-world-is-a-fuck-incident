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
    let transferredBytes = 0;
    let cachedBytes = 0;
    let estimatedBytes = 0;
    let reservedEncodedBytes = 0;
    let reservedRawBytes = 0;
    let reservationSeq = 0;
    const activeReservations = new Map();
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

    function remainingEncoded(spec) {
      return spec.budgetEncodedBytes === Infinity ? Infinity : Math.max(0, spec.budgetEncodedBytes - spentEncodedBytes - reservedEncodedBytes);
    }

    function remainingRaw(spec) {
      return spec.budgetRawBytes === Infinity ? Infinity : Math.max(0, spec.budgetRawBytes - spentRawBytes - reservedRawBytes);
    }

    /**
     * Check whether an asset of a given category and estimated size is permitted.
     * Accounts for both completed transfers and in-flight byte reservations.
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
          remainingEncodedBytes: remainingEncoded(spec),
          remainingRawBytes: remainingRaw(spec)
        };
      }

      if (spec.allow[category] === false) {
        // Explicit user opt-in may load on-demand search/data in LITE+ (never ULTRA_LITE).
        const allowLiteExplicit = spec.id === 'LITE' && (category === 'searchIndex' || category === 'data');
        if (!(info.explicitUserAction && (allowLiteExplicit || (spec.id !== 'ULTRA_LITE' && spec.id !== 'LITE')))) {
          return {
            allowed: false,
            reason: 'profile-disallows-category',
            profile: spec.id,
            remainingEncodedBytes: remainingEncoded(spec),
            remainingRawBytes: remainingRaw(spec)
          };
        }
      }

      // Demand-driven FULL or explicit user action bypasses initial route byte cap.
      if (spec.budgetEncodedBytes === Infinity || info.explicitUserAction) {
        return {
          allowed: true,
          reason: info.explicitUserAction ? 'explicit-user-action' : 'within-budget',
          profile: spec.id,
          remainingEncodedBytes: remainingEncoded(spec),
          remainingRawBytes: remainingRaw(spec)
        };
      }

      const overEncoded = estEncoded > 0 && (spentEncodedBytes + reservedEncodedBytes + estEncoded) > spec.budgetEncodedBytes;
      const overRaw = estRaw > 0 && (spentRawBytes + reservedRawBytes + estRaw) > spec.budgetRawBytes;
      if (overEncoded || overRaw) {
        return {
          allowed: false,
          reason: overEncoded ? 'encoded-budget-exceeded' : 'raw-budget-exceeded',
          profile: spec.id,
          remainingEncodedBytes: remainingEncoded(spec),
          remainingRawBytes: remainingRaw(spec)
        };
      }

      return {
        allowed: true,
        reason: 'within-budget',
        profile: spec.id,
        remainingEncodedBytes: remainingEncoded(spec),
        remainingRawBytes: remainingRaw(spec)
      };
    }

    /**
     * Reserve estimated bytes for an in-flight request so concurrent requests cannot overshoot budget.
     * @param {string} category
     * @param {{ encodedBytes?: number, rawBytes?: number }} [meta]
     * @returns {string} reservationId
     */
    function reserve(category, meta) {
      const info = meta || {};
      const enc = typeof info.encodedBytes === 'number' && Number.isFinite(info.encodedBytes) && info.encodedBytes > 0 ? info.encodedBytes : 0;
      const raw = typeof info.rawBytes === 'number' && Number.isFinite(info.rawBytes) && info.rawBytes > 0 ? info.rawBytes : 0;
      const id = 'res-' + (++reservationSeq);
      activeReservations.set(id, { category, encodedBytes: enc, rawBytes: raw });
      reservedEncodedBytes += enc;
      reservedRawBytes += raw;
      return id;
    }

    /**
     * Release a previously acquired in-flight byte reservation.
     * @param {string|null|undefined} reservationId
     */
    function release(reservationId) {
      if (!reservationId || !activeReservations.has(reservationId)) return false;
      const entry = activeReservations.get(reservationId);
      activeReservations.delete(reservationId);
      reservedEncodedBytes = Math.max(0, reservedEncodedBytes - entry.encodedBytes);
      reservedRawBytes = Math.max(0, reservedRawBytes - entry.rawBytes);
      return true;
    }

    /**
     * Record a completed transfer's compressed, uncompressed, transferred, cached, and estimated bytes.
     * @param {string} category
     * @param {{ encodedBytes?: number, rawBytes?: number, transferredBytes?: number, cached?: boolean, estimated?: boolean }} sizes
     */
    function recordTransfer(category, sizes) {
      const s = sizes || {};
      const enc = typeof s.encodedBytes === 'number' && Number.isFinite(s.encodedBytes) && s.encodedBytes >= 0 ? s.encodedBytes : 0;
      const raw = typeof s.rawBytes === 'number' && Number.isFinite(s.rawBytes) && s.rawBytes >= 0 ? s.rawBytes : 0;
      const xfer = typeof s.transferredBytes === 'number' && Number.isFinite(s.transferredBytes) && s.transferredBytes >= 0
        ? s.transferredBytes
        : (s.cached ? 0 : enc);
      spentEncodedBytes += enc;
      spentRawBytes += raw;
      if (s.cached) {
        cachedBytes += enc;
      } else {
        transferredBytes += xfer;
      }
      if (s.estimated) {
        estimatedBytes += enc;
      }
      if (!byCategory[category]) {
        byCategory[category] = { encodedBytes: 0, rawBytes: 0, transferredBytes: 0, cachedBytes: 0, count: 0 };
      }
      byCategory[category].encodedBytes += enc;
      byCategory[category].rawBytes += raw;
      byCategory[category].transferredBytes += s.cached ? 0 : xfer;
      byCategory[category].cachedBytes += s.cached ? enc : 0;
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
        transferredBytes,
        cachedBytes,
        estimatedBytes,
        reservedEncodedBytes,
        reservedRawBytes,
        remainingEncodedBytes: remainingEncoded(spec),
        remainingRawBytes: remainingRaw(spec),
        categories
      };
    }

    function reset() {
      spentEncodedBytes = 0;
      spentRawBytes = 0;
      transferredBytes = 0;
      cachedBytes = 0;
      estimatedBytes = 0;
      reservedEncodedBytes = 0;
      reservedRawBytes = 0;
      activeReservations.clear();
      for (const key in byCategory) delete byCategory[key];
    }

    return {
      canLoad,
      reserve,
      release,
      recordTransfer,
      getSummary,
      reset
    };
  }

  return Object.freeze({ createBudgetManager });
});
