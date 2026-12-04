/**
 * @fileoverview Sectored Database Loader with AbortController cancellation,
 * live session transfer metering, ANDE integration, and lazy CVE/GHSA id-map lookup.
 */
(function (root) {
  'use strict';

  /**
   * @param {object} opts
   * @param {string} opts.lang
   * @param {function} [opts.onStateChange]
   */
  function createSectorLoader(opts) {
    const lang = opts.lang === 'en' ? 'en' : 'ja';
    const onStateChange = typeof opts.onStateChange === 'function' ? opts.onStateChange : function () {};
    const manifestUrl = '/data/sectors/manifest.' + lang + '.json';

    let manifest = null;
    let idMap = null;
    /** @type {Map<string, object[]>} */
    const loadedSectors = new Map();
    /** @type {Map<string, AbortController>} */
    const inFlight = new Map();
    let sessionBytes = 0;

    function notify(event) {
      onStateChange(Object.assign({
        manifest,
        loadedIds: Array.from(loadedSectors.keys()),
        inFlightIds: Array.from(inFlight.keys()),
        sessionBytes
      }, event || {}));
    }

    function fetchJson(url, options) {
      const o = options || {};
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      if (o.trackId && controller) inFlight.set(o.trackId, controller);

      const useAnde = !!(window.ANDE && typeof window.ANDE.request === 'function' && !o.direct);
      const promise = useAnde
        ? window.ANDE.request(url, {
            category: o.category || 'searchIndex',
            estimatedEncodedBytes: o.gzipBytes || 2000,
            estimatedRawBytes: o.rawBytes || 6000,
            explicitUserAction: !!o.explicitUserAction,
            fetchOptions: controller ? { signal: controller.signal } : {}
          })
        : fetch(url, controller ? { signal: controller.signal } : {}).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          });

      return promise.then(function (data) {
        if (o.trackId) inFlight.delete(o.trackId);
        sessionBytes += (o.gzipBytes || 1500);
        return data;
      }, function (err) {
        if (o.trackId) inFlight.delete(o.trackId);
        throw err;
      });
    }

    function loadManifest() {
      if (manifest) return Promise.resolve(manifest);
      return fetchJson(manifestUrl, {
        category: 'essentialScript',
        gzipBytes: 900,
        rawBytes: 2500,
        explicitUserAction: true,
        direct: true
      }).then(function (data) {
        manifest = data;
        notify({ type: 'manifest-loaded' });
        return manifest;
      });
    }

    function loadSector(sectorId, explicitUserAction) {
      if (loadedSectors.has(sectorId)) {
        return Promise.resolve(loadedSectors.get(sectorId));
      }
      if (!manifest) {
        return loadManifest().then(function () { return loadSector(sectorId, explicitUserAction); });
      }
      const meta = (manifest.sectors || []).find(function (s) { return s.id === sectorId; });
      if (!meta) return Promise.reject(new Error('Unknown sector: ' + sectorId));

      notify({ type: 'sector-loading', sector: meta });
      return fetchJson(meta.url, {
        trackId: sectorId,
        category: 'searchIndex',
        gzipBytes: meta.gzipBytes,
        rawBytes: meta.rawBytes,
        explicitUserAction: !!explicitUserAction
      }).then(function (payload) {
        const recs = Array.isArray(payload.records) ? payload.records : [];
        for (let i = 0; i < recs.length; i++) recs[i]._sectorId = sectorId;
        loadedSectors.set(sectorId, recs);
        notify({ type: 'sector-loaded', sector: meta });
        return recs;
      }, function (err) {
        notify({ type: 'sector-error', sector: meta, error: err });
        throw err;
      });
    }

    function cancelSector(sectorId) {
      const ctrl = inFlight.get(sectorId);
      if (ctrl) {
        try { ctrl.abort(); } catch (_) {}
        inFlight.delete(sectorId);
        notify({ type: 'sector-cancelled', sectorId });
        return true;
      }
      return false;
    }

    function cancelAll() {
      inFlight.forEach(function (ctrl, id) {
        try { ctrl.abort(); } catch (_) {}
        inFlight.delete(id);
      });
      notify({ type: 'cancelled-all' });
    }

    function loadIdMap() {
      if (idMap) return Promise.resolve(idMap);
      const url = (manifest && manifest.idMapUrl) || '/data/sectors/id-map.json';
      return fetchJson(url, {
        category: 'searchIndex',
        gzipBytes: 35000,
        rawBytes: 120000,
        explicitUserAction: true
      }).then(function (payload) {
        idMap = (payload && payload.map) || {};
        notify({ type: 'idmap-loaded' });
        return idMap;
      });
    }

    function findSectorForQuery(query) {
      const trimmed = String(query || '').trim();
      const idMatch = trimmed.match(/(?:CVE-\d{4}-\d+|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})/i);
      const key = idMatch ? idMatch[0].toUpperCase() : trimmed;
      if (!key) return Promise.resolve(null);
      return loadIdMap().then(function (map) {
        return map[key] || map[key.toUpperCase()] || null;
      });
    }

    function getAllLoadedRecords() {
      if (!manifest) return [];
      const out = [];
      for (let i = 0; i < manifest.sectors.length; i++) {
        const sid = manifest.sectors[i].id;
        if (loadedSectors.has(sid)) {
          const rows = loadedSectors.get(sid);
          for (let j = 0; j < rows.length; j++) out.push(rows[j]);
        }
      }
      return out;
    }

    function getRecordById(recordId) {
      let found = null;
      loadedSectors.forEach(function (rows) {
        if (found) return;
        for (let i = 0; i < rows.length; i++) {
          if (rows[i].id === recordId) { found = rows[i]; break; }
        }
      });
      return found;
    }

    function getRemainingStats() {
      if (!manifest) return { count: 0, gzipBytes: 0 };
      let count = 0;
      let gzipBytes = 0;
      for (let i = 0; i < manifest.sectors.length; i++) {
        const s = manifest.sectors[i];
        if (!loadedSectors.has(s.id)) {
          count += 1;
          gzipBytes += s.gzipBytes;
        }
      }
      return { count, gzipBytes };
    }

    return {
      loadManifest,
      loadSector,
      cancelSector,
      cancelAll,
      findSectorForQuery,
      getAllLoadedRecords,
      getRecordById,
      getRemainingStats,
      getManifest: function () { return manifest; },
      isLoaded: function (sid) { return loadedSectors.has(sid); },
      isLoading: function (sid) { return inFlight.has(sid); },
      getSessionBytes: function () { return sessionBytes; }
    };
  }

  root.IB_SECTOR_LOADER = Object.freeze({ createSectorLoader });
})(typeof window !== 'undefined' ? window : globalThis);
