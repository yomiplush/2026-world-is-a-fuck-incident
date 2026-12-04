'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const SectorLoader = require('../src/ui/sector-loader.js');

test('SectorLoader deduplicates concurrent sector requests and supports multi-sector CVE lookup', async () => {
  let fetchCount = 0;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    fetchCount += 1;
    if (url.includes('manifest.en.json')) {
      return {
        ok: true, status: 200,
        json: async () => ({
          sectors: [
            { id: '2026-W48', url: '/data/sectors/week/2026-W48.en.aaa.json', gzipBytes: 2000, rawBytes: 6000 },
            { id: '2026-10-p1', url: '/data/sectors/month/2026-10-p1.en.bbb.json', gzipBytes: 25000, rawBytes: 80000 }
          ],
          idMapUrl: '/data/sectors/id-map.json'
        })
      };
    }
    if (url.includes('id-map.json')) {
      return {
        ok: true, status: 200,
        json: async () => ({
          map: { 'CVE-2026-103406': ['2026-W48', '2026-10-p1'] }
        })
      };
    }
    if (url.includes('2026-W48')) {
      await new Promise(r => setTimeout(r, 15));
      return {
        ok: true, status: 200,
        json: async () => ({ records: [{ id: 'rec-1', title: 'Alpha' }] })
      };
    }
    return {
      ok: true, status: 200,
      json: async () => ({ records: [{ id: 'rec-2', title: 'Beta' }] })
    };
  };

  try {
    const loader = SectorLoader.createSectorLoader({ lang: 'en', maxCachedSectors: 2 });
    await loader.loadManifest();
    const before = fetchCount;
    const [a, b] = await Promise.all([loader.loadSector('2026-W48', true), loader.loadSector('2026-W48', true)]);
    assert.equal(fetchCount - before, 1, 'concurrent loadSector must deduplicate to a single fetch');
    assert.equal(a.length, 1);
    assert.equal(b.length, 1);

    const hits = await loader.findSectorsForQuery('CVE-2026-103406');
    assert.deepEqual(hits, ['2026-W48', '2026-10-p1']);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('SectorLoader recovers from stale manifest 404 by reloading manifest once', async () => {
  let manifestCalls = 0;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('manifest.ja.json')) {
      manifestCalls += 1;
      return {
        ok: true, status: 200,
        json: async () => ({
          sectors: [{
            id: '2026-W49',
            url: manifestCalls === 1 ? '/data/sectors/week/old.json' : '/data/sectors/week/new.json',
            gzipBytes: 2000,
            rawBytes: 6000
          }]
        })
      };
    }
    if (url.includes('old.json')) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    if (url.includes('new.json')) {
      return { ok: true, status: 200, json: async () => ({ records: [{ id: 'fresh-1', title: 'Fresh' }] }) };
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };

  try {
    const loader = SectorLoader.createSectorLoader({ lang: 'ja' });
    await loader.loadManifest();
    const recs = await loader.loadSector('2026-W49', true);
    assert.equal(manifestCalls, 2, 'must refresh manifest once on 404');
    assert.equal(recs[0].id, 'fresh-1');
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('SectorLoader enforces bounded cache eviction and prevents duplicate records', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (url.includes('manifest.en.json')) {
      return {
        ok: true, status: 200,
        json: async () => ({
          sectors: [
            { id: 's1', url: '/data/sectors/week/s1.json', gzipBytes: 1000, rawBytes: 2000 },
            { id: 's2', url: '/data/sectors/week/s2.json', gzipBytes: 1000, rawBytes: 2000 },
            { id: 's3', url: '/data/sectors/week/s3.json', gzipBytes: 1000, rawBytes: 2000 }
          ]
        })
      };
    }
    const id = url.includes('s1') ? 'r1' : (url.includes('s2') ? 'r2' : 'r2'); // duplicate r2 in s3
    return { ok: true, status: 200, json: async () => ({ records: [{ id, title: id }] }) };
  };

  try {
    const loader = SectorLoader.createSectorLoader({ lang: 'en', maxCachedSectors: 2 });
    await loader.loadManifest();
    await loader.loadSector('s1', true);
    await loader.loadSector('s2', true);
    await loader.loadSector('s3', true);
    assert.equal(loader.isLoaded('s1'), false, 'oldest sector must be evicted when maxCachedSectors=2');
    assert.equal(loader.isLoaded('s2'), true);
    assert.equal(loader.isLoaded('s3'), true);
    assert.equal(loader.getAllLoadedRecords().length, 1, 'duplicate record IDs across sectors must be deduplicated');
  } finally {
    globalThis.fetch = origFetch;
  }
});
