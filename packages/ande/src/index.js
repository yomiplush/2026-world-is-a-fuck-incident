/**
 * @fileoverview ANDE (Adaptive Network Delivery Engine) Main Entry Point.
 * Composes profiles, detector, micro-probe, state machine, budget manager,
 * adaptive asset loader, and user preference manager into a cohesive engine.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./profiles.js'),
      require('./detector.js'),
      require('./probe.js'),
      require('./state-machine.js'),
      require('./budget.js'),
      require('./loader.js'),
      require('./preferences.js')
    );
  } else {
    const api = factory(
      root.ANDE_PROFILES,
      root.ANDE_DETECTOR,
      root.ANDE_PROBE,
      root.ANDE_STATE_MACHINE,
      root.ANDE_BUDGET,
      root.ANDE_LOADER,
      root.ANDE_PREFERENCES
    );
    root.ANDE_ENGINE = api;
    if (typeof window !== 'undefined' && !window.ANDE) {
      window.ANDE = api.createANDE({ autoStart: true });
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (
  Profiles,
  Detector,
  Probe,
  StateMachine,
  Budget,
  Loader,
  Preferences
) {
  'use strict';

  /**
   * Create an ANDE engine instance.
   * @param {object} [options]
   */
  function createANDE(options) {
    const opts = options || {};
    const detector = Detector.createDetector(opts.env);
    const preferences = Preferences.createPreferenceManager(opts.preferences);
    const apiSignal = detector.readConnectionApi();

    const stateMachine = StateMachine.createStateMachine(Object.assign({}, opts.stateMachine, {
      initialManualMode: preferences.getMode(),
      initialSaveData: apiSignal.saveData,
      initialOnline: detector.isOnline()
    }));

    const budget = Budget.createBudgetManager(Object.assign({}, opts.budget, {
      getProfile: stateMachine.getProfile
    }));

    const loader = Loader.createAssetLoader(Object.assign({}, opts.loader, {
      budget,
      stateMachine,
      detector
    }));

    const probe = Probe.createMicroProbe(opts.probe);
    let unsubscribeDetector = null;

    function syncDocumentAttributes(profileId, mode) {
      const doc = (opts.env && opts.env.document) || (typeof document !== 'undefined' ? document : null);
      if (!doc || !doc.documentElement) return;
      doc.documentElement.dataset.andeProfile = profileId;
      doc.documentElement.dataset.andeMode = mode;
    }

    function ingestInitialSignals() {
      const conn = detector.readConnectionApi();
      stateMachine.setSaveData(conn.saveData);
      if (conn.supported && conn.estimatedKbps !== null) {
        stateMachine.ingestSample({
          source: 'network-info-api',
          kbps: conn.estimatedKbps,
          rttMs: conn.rttMs,
          confidence: conn.confidence
        });
      }
      const passive = detector.collectPassiveSamples();
      for (let i = 0; i < passive.length; i++) {
        stateMachine.ingestSample(passive[i]);
      }
    }

    function runOptionalProbe() {
      return probe.run({
        saveData: detector.detectSaveData(),
        manualMode: preferences.getMode(),
        online: detector.isOnline()
      }).then(function (result) {
        if (!result.skipped) {
          stateMachine.ingestSample(result);
        }
        return result;
      });
    }

    function setMode(mode) {
      const saveData = detector.detectSaveData();
      const conflict = preferences.checkSaveDataConflict(mode, saveData);
      const res = preferences.setMode(mode);
      if (res.ok) {
        stateMachine.setManualMode(res.mode);
        syncDocumentAttributes(stateMachine.getProfile(), preferences.getMode());
      }
      return Object.assign({}, res, { conflict, profile: stateMachine.getProfile() });
    }

    function resetMode() {
      const res = preferences.reset();
      stateMachine.setManualMode('AUTO');
      ingestInitialSignals();
      syncDocumentAttributes(stateMachine.getProfile(), preferences.getMode());
      return Object.assign({}, res, { profile: stateMachine.getProfile() });
    }

    function start() {
      ingestInitialSignals();
      syncDocumentAttributes(stateMachine.getProfile(), preferences.getMode());
      if (!unsubscribeDetector) {
        unsubscribeDetector = detector.subscribe(function (ev) {
          if (ev.type === 'offline') stateMachine.setOnline(false);
          else if (ev.type === 'online') stateMachine.setOnline(true);
          else if (ev.type === 'connection-change' && ev.api) {
            stateMachine.setSaveData(ev.api.saveData);
            if (ev.api.estimatedKbps !== null) {
              stateMachine.ingestSample({
                source: 'connection-change',
                kbps: ev.api.estimatedKbps,
                rttMs: ev.api.rttMs,
                confidence: ev.api.confidence
              });
            }
          }
          syncDocumentAttributes(stateMachine.getProfile(), preferences.getMode());
        });
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('privacychange', function () { preferences.syncPrivacy(); });
      }
    }

    function stop() {
      if (unsubscribeDetector) {
        unsubscribeDetector();
        unsubscribeDetector = null;
      }
      probe.abort();
      loader.cancelNonEssential('ande-stop');
    }

    stateMachine.subscribe(function (ev) {
      syncDocumentAttributes(ev.profile, preferences.getMode());
    });

    if (opts.autoStart) {
      start();
    }

    return {
      PROFILES: Profiles.PROFILES,
      PROFILE_ORDER: Profiles.PROFILE_ORDER,
      getProfile: stateMachine.getProfile,
      getMode: preferences.getMode,
      getModeSource: preferences.getSource,
      setMode,
      resetMode,
      checkSaveDataConflict: function (mode) {
        return preferences.checkSaveDataConflict(mode, detector.detectSaveData());
      },
      getState: function () {
        return {
          network: stateMachine.snapshot(),
          budget: budget.getSummary(),
          reliability: detector.getReliability(),
          device: detector.getDeviceHints(),
          mode: preferences.getMode(),
          modeSource: preferences.getSource(),
          persistenceAllowed: preferences.isPersistenceAllowed()
        };
      },
      canLoad: budget.canLoad,
      recordTransfer: budget.recordTransfer,
      request: loader.request,
      loadScript: loader.loadScript,
      loadStyle: loader.loadStyle,
      cancelNonEssential: loader.cancelNonEssential,
      cancelAll: loader.cancelAll,
      ingestSample: stateMachine.ingestSample,
      collectPassiveSamples: function () {
        const samples = detector.collectPassiveSamples();
        for (let i = 0; i < samples.length; i++) stateMachine.ingestSample(samples[i]);
        return samples;
      },
      probe: runOptionalProbe,
      subscribe: stateMachine.subscribe,
      start,
      stop
    };
  }

  return Object.freeze({
    createANDE,
    Profiles,
    Detector,
    Probe,
    StateMachine,
    Budget,
    Loader,
    Preferences
  });
});
