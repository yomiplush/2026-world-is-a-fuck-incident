/**
 * @fileoverview ANDE Deterministic Adaptive State Machine.
 * Features: conservative initial state, EMA smoothing, hysteresis, fast downgrade on failures,
 * conservative cooldown-gated upgrades, transition lock, and reload-loop prevention.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./profiles.js'));
  } else {
    root.ANDE_STATE_MACHINE = factory(root.ANDE_PROFILES);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Profiles) {
  'use strict';

  /**
   * @param {object} [options]
   */
  function createStateMachine(options) {
    const opts = options || {};
    const clock = opts.clock || function () { return Date.now(); };
    const emaAlpha = typeof opts.emaAlpha === 'number' ? opts.emaAlpha : 0.35;
    const upgradeCooldownMs = typeof opts.upgradeCooldownMs === 'number' ? opts.upgradeCooldownMs : 12000;
    const downgradeCooldownMs = typeof opts.downgradeCooldownMs === 'number' ? opts.downgradeCooldownMs : 1500;
    const upgradeHysteresis = typeof opts.upgradeHysteresis === 'number' ? opts.upgradeHysteresis : 1.25;
    const minSamplesForUpgrade = typeof opts.minSamplesForUpgrade === 'number' ? opts.minSamplesForUpgrade : 2;
    const minConfidenceForUpgrade = typeof opts.minConfidenceForUpgrade === 'number' ? opts.minConfidenceForUpgrade : 0.45;
    const thresholds = opts.thresholds || {};

    let manualMode = Profiles.normalizeMode(opts.initialManualMode) || 'AUTO';
    let saveData = !!opts.initialSaveData;
    let online = opts.initialOnline !== false;

    // Conservative default when network capabilities are unknown
    let profile = (manualMode !== 'AUTO')
      ? manualMode
      : (!online || saveData ? 'ULTRA_LITE' : 'LITE');

    let emaKbps = null;
    let emaRttMs = null;
    let confidence = 0;
    let sampleCount = 0;
    let consecutiveFailures = 0;
    let lastTransitionAt = -Infinity;
    let transitioning = false;
    const listeners = new Set();

    function emit(event) {
      listeners.forEach(function (fn) {
        try { fn(event); } catch (_) {}
      });
    }

    function snapshot() {
      return {
        profile,
        manualMode,
        saveData,
        online,
        emaKbps,
        emaRttMs,
        confidence,
        sampleCount,
        consecutiveFailures,
        lastTransitionAt
      };
    }

    function commitTransition(nextProfile, reason) {
      if (transitioning) return false;
      if (!Profiles.PROFILES[nextProfile] || nextProfile === profile) return false;
      transitioning = true;
      const previous = profile;
      const direction = Profiles.PROFILE_INDEX[nextProfile] > Profiles.PROFILE_INDEX[previous] ? 'upgrade' : 'downgrade';
      profile = nextProfile;
      lastTransitionAt = clock();
      try {
        emit({
          type: 'profile-change',
          previous,
          profile: nextProfile,
          direction,
          reason,
          state: snapshot()
        });
      } finally {
        transitioning = false;
      }
      return true;
    }

    /**
     * Evaluate priority order:
     * 1. Explicit user selection (manualMode !== AUTO)
     * 2. Offline / Save-Data in AUTO mode
     * 3. Reliable network estimates with hysteresis & cooldown
     * 4. Conservative fallback (LITE)
     */
    function evaluate(reason, extra) {
      const info = extra || {};
      const now = clock();

      // Priority 1: Explicit user override
      if (manualMode !== 'AUTO') {
        commitTransition(manualMode, reason || 'manual-override');
        return snapshot();
      }

      // Priority 2: Offline or Save-Data
      if (!online) {
        commitTransition('ULTRA_LITE', reason || 'offline');
        return snapshot();
      }
      if (saveData) {
        const cap = Profiles.minProfile(profile, 'ULTRA_LITE');
        commitTransition(cap, reason || 'save-data');
        return snapshot();
      }

      // Fast downgrade on repeated failures
      if (consecutiveFailures >= 3) {
        commitTransition('ULTRA_LITE', reason || 'repeated-failures');
        return snapshot();
      }
      if (consecutiveFailures >= 2) {
        commitTransition(Profiles.stepDown(profile, 1), reason || 'consecutive-failures');
        return snapshot();
      }

      // Priority 3: Reliable estimates
      if (emaKbps === null) {
        // Priority 4: Conservative fallback
        commitTransition('LITE', reason || 'conservative-fallback');
        return snapshot();
      }

      let candidate = Profiles.classifyBandwidth(emaKbps, emaRttMs, thresholds);
      if (info.maxProfile) {
        candidate = Profiles.minProfile(candidate, info.maxProfile);
      }

      const currentIdx = Profiles.PROFILE_INDEX[profile];
      const candidateIdx = Profiles.PROFILE_INDEX[candidate];

      if (candidateIdx < currentIdx) {
        // Downgrade quickly (short cooldown)
        if (now - lastTransitionAt >= downgradeCooldownMs || info.forceDowngrade) {
          commitTransition(candidate, reason || 'network-deteriorated');
        }
      } else if (candidateIdx > currentIdx) {
        // Upgrade conservatively: check sample count, confidence, cooldown, and hysteresis
        const cooldownOk = (lastTransitionAt === -Infinity) || (now - lastTransitionAt >= upgradeCooldownMs);
        const evidenceOk = sampleCount >= minSamplesForUpgrade && confidence >= minConfidenceForUpgrade;
        const nextOneStep = Profiles.stepUp(profile, 1);
        const nextMinKbps = Profiles.PROFILES[nextOneStep].minKbps;
        const hysteresisOk = emaKbps >= (nextMinKbps * upgradeHysteresis);

        // Allow direct jump on initial classification if high confidence, otherwise step one level at a time
        const target = (lastTransitionAt === -Infinity && confidence >= 0.55)
          ? candidate
          : nextOneStep;

        if (cooldownOk && evidenceOk && hysteresisOk) {
          commitTransition(target, reason || 'network-improved');
        }
      }

      return snapshot();
    }

    function ingestSample(sample) {
      if (!sample || typeof sample !== 'object') return snapshot();
      if (sample.failed) {
        consecutiveFailures += 1;
        return evaluate(sample.timedOut ? 'request-timeout' : 'request-failure', { forceDowngrade: consecutiveFailures >= 2 });
      }
      if (typeof sample.kbps === 'number' && Number.isFinite(sample.kbps) && sample.kbps >= 0) {
        consecutiveFailures = 0;
        sampleCount += 1;
        emaKbps = emaKbps === null ? sample.kbps : (emaAlpha * sample.kbps + (1 - emaAlpha) * emaKbps);
        if (typeof sample.rttMs === 'number' && Number.isFinite(sample.rttMs) && sample.rttMs > 0) {
          emaRttMs = emaRttMs === null ? sample.rttMs : (emaAlpha * sample.rttMs + (1 - emaAlpha) * emaRttMs);
        }
        const sampleConf = typeof sample.confidence === 'number' ? sample.confidence : 0.4;
        confidence = Math.min(1, Math.max(confidence, sampleConf) + (sampleCount > 1 ? 0.08 : 0));
        return evaluate('sample:' + (sample.source || 'unknown'), { maxProfile: sample.maxProfile });
      }
      return snapshot();
    }

    function setManualMode(mode) {
      const normalized = Profiles.normalizeMode(mode);
      if (!normalized) return snapshot();
      manualMode = normalized;
      if (manualMode === 'AUTO') {
        return evaluate('mode-auto');
      }
      commitTransition(manualMode, 'manual-selection');
      return snapshot();
    }

    function setSaveData(flag) {
      saveData = !!flag;
      return evaluate('save-data-change', { forceDowngrade: saveData });
    }

    function setOnline(flag) {
      const wasOffline = !online;
      online = !!flag;
      if (!online) {
        return evaluate('offline', { forceDowngrade: true });
      }
      if (wasOffline && online) {
        consecutiveFailures = 0;
        // Recover conservatively to LITE first, then let new samples upgrade
        if (manualMode === 'AUTO' && !saveData && profile === 'ULTRA_LITE') {
          commitTransition('LITE', 'connection-recovered');
        }
      }
      return evaluate('online');
    }

    function subscribe(fn) {
      listeners.add(fn);
      return function () { listeners.delete(fn); };
    }

    return {
      getProfile: function () { return profile; },
      snapshot,
      ingestSample,
      setManualMode,
      setSaveData,
      setOnline,
      evaluate,
      subscribe
    };
  }

  return Object.freeze({ createStateMachine });
});
