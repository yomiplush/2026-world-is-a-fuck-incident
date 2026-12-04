/**
 * Infosec Briefing — Adaptive Presentation Profile Controller.
 * Defines Auto / Full / Reduced / Ultralight presentation profiles on top of
 * native browser signals, passive resource timing, and ANDE (when present).
 * Zero external requests, zero telemetry, safe when storage is unavailable.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ib_presentation_profile';
  var VALID_MODES = { auto: true, full: true, reduced: true, ultralight: true };

  function safeStorageGet(key) {
    try {
      if (window.PRIVACY && typeof window.PRIVACY.allowsStorage === 'function' && !window.PRIVACY.allowsStorage()) {
        return null;
      }
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (window.PRIVACY && typeof window.PRIVACY.allowsStorage === 'function' && !window.PRIVACY.allowsStorage()) {
        return false;
      }
      if (!window.localStorage) return false;
      if (value === 'auto' || !value) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function normalizeMode(raw) {
    if (typeof raw !== 'string') return null;
    var val = raw.trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (val === 'ultralite' || val === 'ultralight') return 'ultralight';
    if (val === 'lite' || val === 'reduced') return 'reduced';
    if (val === 'full' || val === 'enhanced' || val === 'standard') return 'full';
    if (val === 'auto') return 'auto';
    return null;
  }

  function readQueryOverride() {
    try {
      var params = new URLSearchParams(location.search);
      var fromProfile = normalizeMode(params.get('profile'));
      if (fromProfile) return fromProfile;
      var fromMode = params.get('mode');
      if (fromMode) {
        var norm = normalizeMode(fromMode);
        if (norm) return norm;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  function readNetworkSignals() {
    var conn = null;
    try {
      conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    } catch (_) { conn = null; }

    var saveData = Boolean(conn && conn.saveData === true);
    var effectiveType = (conn && typeof conn.effectiveType === 'string') ? conn.effectiveType.toLowerCase() : '';
    var downlink = (conn && typeof conn.downlink === 'number' && Number.isFinite(conn.downlink)) ? conn.downlink : null;
    var rtt = (conn && typeof conn.rtt === 'number' && Number.isFinite(conn.rtt)) ? conn.rtt : null;

    var navResponseMs = null;
    try {
      if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
        var navEntries = performance.getEntriesByType('navigation');
        if (navEntries && navEntries.length > 0) {
          var n = navEntries[0];
          if (typeof n.responseEnd === 'number' && typeof n.requestStart === 'number' && n.responseEnd > n.requestStart) {
            navResponseMs = n.responseEnd - n.requestStart;
          }
        }
      }
    } catch (_) { /* optional */ }

    var andeProfile = null;
    var andeMode = null;
    try {
      if (window.ANDE) {
        if (typeof window.ANDE.getProfile === 'function') andeProfile = window.ANDE.getProfile();
        if (typeof window.ANDE.getMode === 'function') andeMode = window.ANDE.getMode();
      }
    } catch (_) { /* optional */ }

    return {
      saveData: saveData,
      effectiveType: effectiveType,
      downlink: downlink,
      rtt: rtt,
      navResponseMs: navResponseMs,
      andeProfile: andeProfile,
      andeMode: andeMode
    };
  }

  function resolveAutoProfile(signals) {
    if (signals.saveData) return 'reduced';
    if (signals.effectiveType === 'slow-2g' || signals.effectiveType === '2g') return 'reduced';
    if (signals.effectiveType === '3g') return 'reduced';
    if (signals.rtt !== null && signals.rtt >= 600) return 'reduced';
    if (signals.downlink !== null && signals.downlink > 0 && signals.downlink < 1.2) return 'reduced';
    if (signals.navResponseMs !== null && signals.navResponseMs >= 1600) return 'reduced';
    if (signals.andeMode === 'ULTRA_LITE' || signals.andeProfile === 'ULTRA_LITE') return 'reduced';
    return 'full';
  }

  function getSavedMode() {
    var query = readQueryOverride();
    if (query && VALID_MODES[query]) return query;
    var stored = normalizeMode(safeStorageGet(STORAGE_KEY));
    if (stored && VALID_MODES[stored]) return stored;
    return 'auto';
  }

  function applyAttributes(mode, profile) {
    var root = document.documentElement;
    if (!root) return;
    root.dataset.ibProfileMode = mode;
    root.dataset.ibProfile = profile;
  }

  function currentLanguage() {
    var lang = document.documentElement && document.documentElement.lang;
    return lang === 'en' ? 'en' : 'ja';
  }

  function navigateToUltralight() {
    var target = currentLanguage() === 'en' ? '/ultra-lite/en/' : '/ultra-lite/';
    location.assign(target);
  }

  function initPresentationProfile() {
    var signals = readNetworkSignals();
    var mode = getSavedMode();
    var profile = mode === 'auto' ? resolveAutoProfile(signals) : mode;

    applyAttributes(mode, profile);

    var select = document.getElementById('ib-profile-select');
    if (select) {
      select.value = mode;
      select.addEventListener('change', function () {
        var nextMode = normalizeMode(select.value) || 'auto';
        if (nextMode === 'ultralight') {
          safeStorageSet(STORAGE_KEY, 'auto');
          navigateToUltralight();
          return;
        }
        safeStorageSet(STORAGE_KEY, nextMode);
        var nextProfile = nextMode === 'auto' ? resolveAutoProfile(readNetworkSignals()) : nextMode;
        applyAttributes(nextMode, nextProfile);
        try {
          if (window.ANDE && typeof window.ANDE.setMode === 'function') {
            window.ANDE.setMode(nextMode === 'auto' ? 'AUTO' : (nextMode === 'reduced' ? 'LITE' : 'FULL'));
          }
        } catch (_) { /* optional */ }
      });
    }

    var api = Object.freeze({
      getMode: function () { return mode; },
      getProfile: function () { return document.documentElement.dataset.ibProfile || profile; },
      getSignals: function () { return signals; },
      setMode: function (next) {
        var normalized = normalizeMode(next) || 'auto';
        mode = normalized;
        if (normalized === 'ultralight') {
          navigateToUltralight();
          return 'ultralight';
        }
        safeStorageSet(STORAGE_KEY, normalized);
        profile = normalized === 'auto' ? resolveAutoProfile(readNetworkSignals()) : normalized;
        applyAttributes(mode, profile);
        if (select) select.value = mode;
        return profile;
      }
    });

    window.IB_PROFILE = api;
    return api;
  }

  window.IB_PROFILE_INIT = initPresentationProfile;
})();
