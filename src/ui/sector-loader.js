/**
 * @fileoverview Sectored Database Loader with AbortController cancellation,
 * concurrent request deduplication, bounded cache eviction, stale-manifest recovery,
 * live session transfer metering, ANDE integration, and multi-sector CVE/GHSA id-map lookup.
 */
(function (root) {
  'use strict';

  /**
   * @param {object} opts
   * @param {string} opts.lang
   * @param {function} [opts.onStateChange]
   * @param {number} [opts.maxCachedSectors]
   */
  function createSectorLoader(opts) {
    const lang = opts.lang === 'en' ? 'en' : 'ja';
    const onStateChange = typeof opts.onStateChange === 'function' ? opts.onStateChange : function () {};
    const maxCachedSectors = typeof opts.maxCachedSectors === 'number' && opts.maxCachedSectors > 0 ? opts.maxCachedSectors : 24;
    const manifestUrl = '/data/sectors/manifest.' + lang + '.json';

    let manifest = null;
    let manifestPromise = null;
    let idMap = null;
    let idMapPromise = null;
    /** @type {Map<string, object[]>} */
    const loadedSectors = new Map();
    /** @type {Map<string, AbortController>} */
    const inFlight = new Map();
    /** @type {Map<string, Promise<object[]>>} */
    const inFlightPromises = new Map();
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

      const useAnde = !!(typeof window !== 'undefined' && window.ANDE && typeof window.ANDE.request === 'function' && !o.direct);
      const promise = useAnde
        ? window.ANDE.request(url, {
            category: o.category || 'searchIndex',
            estimatedEncodedBytes: o.gzipBytes || 2000,
            estimatedRawBytes: o.rawBytes || 6000,
            explicitUserAction: !!o.explicitUserAction,
            signal: controller ? controller.signal : undefined,
            fetchOptions: controller ? { signal: controller.signal } : {}
          })
        : fetch(url, controller ? { signal: controller.signal } : {}).then(function (r) {
            if (!r.ok) {
              const err = new Error('HTTP ' + r.status);
              err.status = r.status;
              throw err;
            }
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

    function loadManifest(forceReload) {
      if (manifest && !forceReload) return Promise.resolve(manifest);
      if (manifestPromise && !forceReload) return manifestPromise;
      const url = forceReload ? (manifestUrl + '?r=' + Date.now()) : manifestUrl;
      manifestPromise = fetchJson(url, {
        category: 'essentialScript',
        gzipBytes: 900,
        rawBytes: 2500,
        explicitUserAction: true,
        direct: true
      }).then(function (data) {
        manifest = data;
        manifestPromise = null;
        notify({ type: 'manifest-loaded' });
        return manifest;
      }, function (err) {
        manifestPromise = null;
        throw err;
      });
      return manifestPromise;
    }

    function evictIfNeeded(keepSectorId) {
      while (loadedSectors.size >= maxCachedSectors) {
        let evicted = false;
        for (const key of loadedSectors.keys()) {
          if (key !== keepSectorId) {
            loadedSectors.delete(key);
            evicted = true;
            break;
          }
        }
        if (!evicted) break;
      }
    }

    function loadSector(sectorId, explicitUserAction, _retried) {
      if (loadedSectors.has(sectorId)) {
        // Refresh LRU order
        const cached = loadedSectors.get(sectorId);
        loadedSectors.delete(sectorId);
        loadedSectors.set(sectorId, cached);
        return Promise.resolve(cached);
      }
      if (inFlightPromises.has(sectorId)) {
        return inFlightPromises.get(sectorId);
      }
      if (!manifest) {
        return loadManifest(false).then(function () { return loadSector(sectorId, explicitUserAction, _retried); });
      }
      const meta = (manifest.sectors || []).find(function (s) { return s.id === sectorId; });
      if (!meta) return Promise.reject(new Error('Unknown sector: ' + sectorId));

      notify({ type: 'sector-loading', sector: meta });
      const isTinyDefault = !!(meta.defaultLoad && meta.gzipBytes <= 8192);
      const p = fetchJson(meta.url, {
        trackId: sectorId,
        category: isTinyDefault ? 'essentialScript' : 'searchIndex',
        gzipBytes: meta.gzipBytes,
        rawBytes: meta.rawBytes,
        explicitUserAction: !!explicitUserAction
      }).then(function (payload) {
        inFlightPromises.delete(sectorId);
        const recs = Array.isArray(payload.records) ? payload.records : [];
        for (let i = 0; i < recs.length; i++) recs[i]._sectorId = sectorId;
        evictIfNeeded(sectorId);
        loadedSectors.set(sectorId, recs);
        notify({ type: 'sector-loaded', sector: meta });
        return recs;
      }, function (err) {
        inFlightPromises.delete(sectorId);
        const is404 = err && (err.status === 404 || /HTTP 404/.test(String(err.message || '')));
        if (is404 && !_retried) {
          // Recover from stale cached manifest after a deployment
          return loadManifest(true).then(function () {
            return loadSector(sectorId, explicitUserAction, true);
          });
        }
        const isAbort = err && err.name === 'AbortError';
        notify({ type: isAbort ? 'sector-cancelled' : 'sector-error', sector: meta, sectorId, error: err });
        throw err;
      });
      inFlightPromises.set(sectorId, p);
      return p;
    }

    function cancelSector(sectorId) {
      const ctrl = inFlight.get(sectorId);
      if (ctrl) {
        try { ctrl.abort('user-cancel'); } catch (_) {}
        inFlight.delete(sectorId);
        inFlightPromises.delete(sectorId);
        notify({ type: 'sector-cancelled', sectorId });
        return true;
      }
      return false;
    }

    function cancelAll() {
      inFlight.forEach(function (ctrl, id) {
        try { ctrl.abort('cancel-all'); } catch (_) {}
        inFlight.delete(id);
        inFlightPromises.delete(id);
      });
      notify({ type: 'cancelled-all' });
    }

    function loadIdMap() {
      if (idMap) return Promise.resolve(idMap);
      if (idMapPromise) return idMapPromise;
      const url = (manifest && manifest.idMapUrl) || '/data/sectors/id-map.json';
      idMapPromise = fetchJson(url, {
        category: 'searchIndex',
        gzipBytes: 12000,
        rawBytes: 45000,
        explicitUserAction: true
      }).then(function (payload) {
        idMap = (payload && payload.map) || {};
        idMapPromise = null;
        notify({ type: 'idmap-loaded' });
        return idMap;
      }, function (err) {
        idMapPromise = null;
        throw err;
      });
      return idMapPromise;
    }

    function normalizeSectorHits(hit) {
      if (!hit) return [];
      if (Array.isArray(hit)) return hit.filter(Boolean);
      return [String(hit)];
    }

    function findSectorsForQuery(query) {
      const trimmed = String(query || '').trim();
      const idMatch = trimmed.match(/(?:CVE-\d{4}-\d+|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})/i);
      const key = idMatch ? idMatch[0].toUpperCase() : trimmed;
      if (!key) return Promise.resolve([]);
      return loadIdMap().then(function (map) {
        const hit = map[key] || map[key.toUpperCase()] || null;
        return normalizeSectorHits(hit);
      });
    }

    function findSectorForQuery(query) {
      return findSectorsForQuery(query).then(function (list) {
        return list.length ? list[0] : null;
      });
    }

    function getAllLoadedRecords() {
      if (!manifest) return [];
      const out = [];
      const seen = new Set();
      for (let i = 0; i < manifest.sectors.length; i++) {
        const sid = manifest.sectors[i].id;
        if (loadedSectors.has(sid)) {
          const rows = loadedSectors.get(sid);
          for (let j = 0; j < rows.length; j++) {
            const rec = rows[j];
            if (rec && !seen.has(rec.id)) {
              seen.add(rec.id);
              out.push(rec);
            }
          }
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
      findSectorsForQuery,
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

  if (typeof module === 'object' && module.exports) {
    module.exports = Object.freeze({ createSectorLoader });
  } else {
    root.IB_SECTOR_LOADER = Object.freeze({ createSectorLoader });
  }
})(typeof window !== 'undefined' ? window : globalThis);
