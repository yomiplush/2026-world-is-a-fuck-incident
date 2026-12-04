/**
 * @fileoverview ANDE User Preference Manager.
 * Supports URL ?mode= overrides, privacy-gated local persistence, Save-Data conflict detection, and reset.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./profiles.js'));
  } else {
    root.ANDE_PREFERENCES = factory(root.ANDE_PROFILES);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Profiles) {
  'use strict';

  const DEFAULT_KEY = 'ande-delivery-mode';

  /**
   * @param {object} [options]
   * @param {string} [options.storageKey]
   * @param {string} [options.search]
   * @param {function(): boolean} [options.canPersist]
   * @param {Storage|null} [options.storage]
   */
  function createPreferenceManager(options) {
    const opts = options || {};
    const storageKey = opts.storageKey || DEFAULT_KEY;
    const storage = typeof opts.storage !== 'undefined'
      ? opts.storage
      : (typeof localStorage !== 'undefined' ? localStorage : null);

    function isPersistenceAllowed() {
      if (typeof opts.canPersist === 'function') {
        try { return !!opts.canPersist(); } catch (_) { return false; }
      }
      if (typeof window !== 'undefined' && window.PRIVACY && typeof window.PRIVACY.getChoice === 'function') {
        try { return window.PRIVACY.getChoice() === true; } catch (_) { return false; }
      }
      return false;
    }

    function readStorage() {
      if (!storage || !isPersistenceAllowed()) return null;
      try {
        return Profiles.normalizeMode(storage.getItem(storageKey));
      } catch (_) {
        return null;
      }
    }

    function writeStorage(mode) {
      if (!storage) return false;
      try {
        if (!isPersistenceAllowed() || !mode || mode === 'AUTO') {
          storage.removeItem(storageKey);
          return false;
        }
        storage.setItem(storageKey, mode);
        return true;
      } catch (_) {
        return false;
      }
    }

    function readUrlMode(search) {
      const qs = typeof search === 'string'
        ? search
        : (typeof location !== 'undefined' && location.search ? location.search : '');
      const match = qs.match(/[?&]mode=([^&#]*)/i);
      if (!match) return null;
      try {
        return Profiles.normalizeMode(decodeURIComponent(match[1]));
      } catch (_) {
        return null;
      }
    }

    let memoryMode = readUrlMode(opts.search) || readStorage() || 'AUTO';
    let source = readUrlMode(opts.search) ? 'url' : (readStorage() ? 'storage' : 'default');

    function getMode() {
      return memoryMode;
    }

    function getSource() {
      return source;
    }

    function setMode(nextMode) {
      const normalized = Profiles.normalizeMode(nextMode);
      if (!normalized) return { ok: false, mode: memoryMode, persisted: false };
      memoryMode = normalized;
      source = 'user';
      const persisted = writeStorage(normalized);
      return { ok: true, mode: memoryMode, persisted };
    }

    function syncPrivacy() {
      if (!isPersistenceAllowed()) {
        writeStorage(null);
      } else if (memoryMode !== 'AUTO') {
        writeStorage(memoryMode);
      }
    }

    function reset() {
      memoryMode = 'AUTO';
      source = 'default';
      writeStorage(null);
      return { ok: true, mode: 'AUTO', persisted: false };
    }

    /**
     * Check whether a manual mode conflicts with Save-Data preference.
     * @param {string} mode
     * @param {boolean} saveData
     */
    function checkSaveDataConflict(mode, saveData) {
      const normalized = Profiles.normalizeMode(mode);
      if (!saveData || !normalized || normalized === 'AUTO') {
        return { conflict: false, estimatedAdditionalKb: 0 };
      }
      if (normalized === 'FULL') {
        return {
          conflict: true,
          estimatedAdditionalKb: 500,
          messageKey: 'save-data-full-warning'
        };
      }
      if (normalized === 'ENHANCED') {
        return {
          conflict: true,
          estimatedAdditionalKb: 250,
          messageKey: 'save-data-enhanced-warning'
        };
      }
      return { conflict: false, estimatedAdditionalKb: 0 };
    }

    return {
      getMode,
      getSource,
      setMode,
      reset,
      syncPrivacy,
      readUrlMode,
      checkSaveDataConflict,
      isPersistenceAllowed
    };
  }

  return Object.freeze({ createPreferenceManager });
});
