const test = require('node:test');
const assert = require('node:assert/strict');
const ANDE = require('../packages/ande/src/index.js');

test('ANDE classifies representative bandwidths across 9.6 Kbps to 100 Mbps', () => {
  const { classifyBandwidth } = ANDE.Profiles;
  assert.equal(classifyBandwidth(9.6, 800), 'ULTRA_LITE');
  assert.equal(classifyBandwidth(28.8, 500), 'ULTRA_LITE');
  assert.equal(classifyBandwidth(56, 300), 'ULTRA_LITE');
  assert.equal(classifyBandwidth(128, 250), 'LITE');
  assert.equal(classifyBandwidth(384, 200), 'LITE');
  assert.equal(classifyBandwidth(512, 150), 'STANDARD');
  assert.equal(classifyBandwidth(1000, 120), 'STANDARD');
  assert.equal(classifyBandwidth(5000, 60), 'ENHANCED');
  assert.equal(classifyBandwidth(20000, 30), 'FULL');
  assert.equal(classifyBandwidth(100000, 15), 'FULL');
});

test('ANDE caps profile on high latency regardless of nominal bandwidth', () => {
  const { classifyBandwidth } = ANDE.Profiles;
  assert.equal(classifyBandwidth(50000, 2600), 'ULTRA_LITE');
  assert.equal(classifyBandwidth(50000, 1500), 'LITE');
  assert.equal(classifyBandwidth(50000, 700), 'STANDARD');
});

test('Missing Network Information API defaults conservatively to LITE, never FULL', () => {
  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '', storage: null }
  });
  engine.start();
  assert.equal(engine.getProfile(), 'LITE');
  assert.equal(engine.getMode(), 'AUTO');
});

test('Save-Data forces ULTRA_LITE in AUTO mode and skips micro-probe', async () => {
  let fetched = false;
  const engine = ANDE.createANDE({
    env: {
      navigator: { onLine: true, connection: { saveData: true, effectiveType: '4g', downlink: 10, rtt: 50 } },
      performance: { getEntriesByType: () => [] }
    },
    preferences: { search: '', storage: null },
    probe: { fetch: () => { fetched = true; return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(2048)) }); } }
  });
  engine.start();
  assert.equal(engine.getProfile(), 'ULTRA_LITE');
  const probeRes = await engine.probe();
  assert.equal(probeRes.skipped, true);
  assert.equal(probeRes.reason, 'save-data-enabled');
  assert.equal(fetched, false);

  const conflict = engine.checkSaveDataConflict('FULL');
  assert.equal(conflict.conflict, true);
  assert.ok(conflict.estimatedAdditionalKb > 0);
});

test('PerformanceResourceTiming excludes cache hits, SW cache hits, cross-origin, and tiny entries', () => {
  const { evaluateTimingEntry } = ANDE.Detector;
  const origin = 'https://www.infosec-briefing.net';

  assert.equal(evaluateTimingEntry({ name: origin + '/a.js', transferSize: 0, duration: 5 }, origin).valid, false);
  assert.equal(evaluateTimingEntry({ name: origin + '/a.js', workerStart: 1, transferSize: 0, duration: 5 }, origin).valid, false);
  assert.equal(evaluateTimingEntry({ name: 'https://evil.example/a.js', transferSize: 5000, duration: 50 }, origin).valid, false);
  assert.equal(evaluateTimingEntry({ name: origin + '/tiny.txt', transferSize: 120, duration: 10 }, origin).valid, false);

  const valid = evaluateTimingEntry({
    name: origin + '/assets/boot.js',
    transferSize: 10000,
    requestStart: 100,
    responseStart: 140,
    responseEnd: 200
  }, origin);
  assert.equal(valid.valid, true);
  assert.equal(valid.kbps, 800); // 10000 * 8 / 100ms = 800 kbps
  assert.equal(valid.rttMs, 40);
});

test('Micro probe rejects external URLs, tracking query strings, enforces cooldown, and caps profile at STANDARD', async () => {
  const { isSafeSameOriginProbeUrl, createMicroProbe } = ANDE.Probe;
  assert.equal(isSafeSameOriginProbeUrl('/probe/2k.txt', 'https://www.infosec-briefing.net'), true);
  assert.equal(isSafeSameOriginProbeUrl('/probe/2k.txt?id=123', 'https://www.infosec-briefing.net'), false);
  assert.equal(isSafeSameOriginProbeUrl('https://other.example/probe', 'https://www.infosec-briefing.net'), false);

  let now = 1000;
  let calls = 0;
  const probe = createMicroProbe({
    url: '/probe/2k.txt',
    cooldownMs: 30000,
    clock: () => now,
    now: () => (calls === 1 ? 10 : 12), // 2ms transfer of 2048 bytes -> huge nominal kbps
    fetch: () => {
      calls += 1;
      return Promise.resolve({
        ok: true,
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(2048))
      });
    }
  });

  const first = await probe.run({ saveData: false, manualMode: 'AUTO', online: true });
  assert.equal(first.skipped, false);
  assert.equal(first.maxProfile, 'STANDARD');
  assert.ok(first.confidence <= 0.45);

  // Cooldown prevents immediate second probe
  const second = await probe.run({ saveData: false, manualMode: 'AUTO', online: true });
  assert.equal(second.skipped, true);
  assert.equal(second.reason, 'cooldown-active');
});

test('State machine downgrades fast on failures, upgrades conservatively with cooldown, and recovers from offline', () => {
  let t = 100000;
  const sm = ANDE.StateMachine.createStateMachine({
    clock: () => t,
    upgradeCooldownMs: 10000,
    downgradeCooldownMs: 1000
  });

  assert.equal(sm.getProfile(), 'LITE');

  // Feed strong fast samples
  sm.ingestSample({ source: 'transfer', kbps: 25000, rttMs: 25, confidence: 0.6 });
  sm.ingestSample({ source: 'transfer', kbps: 30000, rttMs: 20, confidence: 0.7 });
  assert.equal(sm.getProfile(), 'FULL');

  // Repeated failures trigger fast downgrade
  sm.ingestSample({ failed: true, timedOut: true });
  sm.ingestSample({ failed: true, timedOut: true });
  assert.equal(sm.getProfile(), 'ENHANCED');
  sm.ingestSample({ failed: true, timedOut: false });
  assert.equal(sm.getProfile(), 'ULTRA_LITE');

  // Offline -> stays ULTRA_LITE; recovery -> conservatively steps to LITE
  sm.setOnline(false);
  assert.equal(sm.getProfile(), 'ULTRA_LITE');
  t += 5000;
  sm.setOnline(true);
  assert.equal(sm.getProfile(), 'LITE');

  // Cooldown prevents instant jump back to FULL
  sm.ingestSample({ source: 'transfer', kbps: 50000, rttMs: 15, confidence: 0.8 });
  assert.equal(sm.getProfile(), 'LITE');

  // After cooldown, steps up one level at a time
  t += 15000;
  sm.ingestSample({ source: 'transfer', kbps: 50000, rttMs: 15, confidence: 0.8 });
  assert.equal(sm.getProfile(), 'STANDARD');
});

test('Budget manager enforces ULTRA_LITE blocklist and tracks compressed/raw bytes separately', () => {
  let current = 'ULTRA_LITE';
  const budget = ANDE.Budget.createBudgetManager({ getProfile: () => current });

  for (const cat of ['image', 'font', 'audio', 'motion3d', 'searchIndex', 'historicalData', 'nonessentialScript', 'prefetch']) {
    assert.equal(budget.canLoad(cat, { encodedBytes: 100, rawBytes: 200 }).allowed, false, `ULTRA_LITE must block ${cat}`);
  }
  assert.equal(budget.canLoad('html', { encodedBytes: 4000, rawBytes: 12000 }).allowed, true);

  current = 'STANDARD';
  budget.recordTransfer('css', { encodedBytes: 10000, rawBytes: 35000 });
  const summary = budget.getSummary();
  assert.equal(summary.spentEncodedBytes, 10000);
  assert.equal(summary.spentRawBytes, 35000);
  assert.equal(budget.canLoad('searchIndex', { encodedBytes: 95000, rawBytes: 150000 }).allowed, false);
});

test('Asset loader cancels in-flight nonessential requests when profile downgrades', async () => {
  let aborted = false;
  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '?mode=full', storage: null },
    loader: {
      fetch: (_url, opts) => new Promise((_resolve, reject) => {
        if (opts.signal.aborted) {
          aborted = true;
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
          return;
        }
        opts.signal.addEventListener('abort', () => {
          aborted = true;
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      })
    }
  });
  engine.start();
  assert.equal(engine.getProfile(), 'FULL');

  const pending = engine.request('/data/heavy.json', { category: 'historicalData', essential: false });
  await Promise.resolve();
  engine.setMode('ULTRA_LITE');

  await assert.rejects(pending, /Aborted/);
  assert.equal(aborted, true);
});

test('URL ?mode= override and privacy-gated persistence work deterministically', () => {
  const store = new Map();
  const mockStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  let consent = false;

  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '?mode=ultra-lite', storage: mockStorage, canPersist: () => consent }
  });
  engine.start();
  assert.equal(engine.getProfile(), 'ULTRA_LITE');
  assert.equal(engine.getMode(), 'ULTRA_LITE');
  assert.equal(engine.getModeSource(), 'url');

  // Without consent, setMode does not write to storage
  const res1 = engine.setMode('STANDARD');
  assert.equal(res1.persisted, false);
  assert.equal(store.size, 0);

  // With consent, setMode persists
  consent = true;
  const res2 = engine.setMode('ENHANCED');
  assert.equal(res2.persisted, true);
  assert.equal(store.get('ande-delivery-mode'), 'ENHANCED');

  // Reset clears storage and returns to AUTO
  engine.resetMode();
  assert.equal(engine.getMode(), 'AUTO');
  assert.equal(store.size, 0);
});

test('Asset loader composes caller AbortSignal without penalizing network reliability', async () => {
  let seenSignal = null;
  let aborted = false;
  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '?mode=full', storage: null },
    loader: {
      fetch: (_url, opts) => new Promise((_resolve, reject) => {
        seenSignal = opts.signal;
        opts.signal.addEventListener('abort', () => {
          aborted = true;
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      })
    }
  });
  engine.start();

  const callerCtrl = new AbortController();
  const pending = engine.request('/data/sector.json', {
    category: 'searchIndex',
    fetchOptions: { signal: callerCtrl.signal }
  });
  await Promise.resolve();
  assert.ok(seenSignal, 'fetch must receive a composed AbortSignal');
  callerCtrl.abort('user-cancel');

  await assert.rejects(pending, /Aborted/);
  assert.equal(aborted, true);
  assert.equal(engine.getState().reliability.failedRequests, 0, 'caller abort must not penalize network reliability');
  assert.equal(engine.getState().budget.reservedEncodedBytes, 0, 'reservation must be released after abort');
});

test('Asset loader measures exact UTF-8 bytes without JSON reserialization and enforces in-flight reservations', async () => {
  const jpPayload = JSON.stringify({ title: '脆弱性情報テスト' });
  const expectedUtf8 = Buffer.byteLength(jpPayload, 'utf8');
  assert.ok(expectedUtf8 > jpPayload.length, 'Japanese string must have more UTF-8 bytes than UTF-16 code units');

  let releaseFirst;
  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '?mode=standard', storage: null },
    loader: {
      fetch: () => new Promise(resolve => {
        releaseFirst = () => resolve({
          ok: true,
          status: 200,
          headers: { get: () => null },
          text: () => Promise.resolve(jpPayload)
        });
      })
    }
  });
  engine.start();

  // Reserve 90 KB of the 100 KB STANDARD encoded budget
  const first = engine.request('/data/a.json', {
    category: 'searchIndex',
    estimatedEncodedBytes: 90 * 1024,
    estimatedRawBytes: 100 * 1024
  });
  await Promise.resolve();
  assert.equal(engine.getState().budget.reservedEncodedBytes, 90 * 1024);

  // Concurrent request needing 20 KB more must be blocked while first is in-flight
  await assert.rejects(
    engine.request('/data/b.json', {
      category: 'searchIndex',
      estimatedEncodedBytes: 20 * 1024,
      estimatedRawBytes: 30 * 1024
    }),
    /ANDE blocked/
  );

  releaseFirst();
  const data = await first;
  assert.equal(data.title, '脆弱性情報テスト');
  const summary = engine.getState().budget;
  assert.equal(summary.reservedEncodedBytes, 0);
  assert.equal(summary.spentRawBytes, expectedUtf8);
});

test('Asset loader enforces bounded concurrency and cancels queued requests on caller abort', async () => {
  const active = [];
  const resolvers = [];
  const engine = ANDE.createANDE({
    env: { navigator: { onLine: true }, performance: { getEntriesByType: () => [] } },
    preferences: { search: '?mode=full', storage: null },
    loader: {
      maxConcurrency: 1,
      fetch: (url) => new Promise(resolve => {
        active.push(url);
        resolvers.push(() => resolve({
          ok: true,
          status: 200,
          headers: { get: () => '100' },
          text: () => Promise.resolve('{"ok":true}')
        }));
      })
    }
  });
  engine.start();

  const p1 = engine.request('/data/1.json', { category: 'searchIndex' });
  const ctrl2 = new AbortController();
  const p2 = engine.request('/data/2.json', { category: 'searchIndex', signal: ctrl2.signal });
  const p3 = engine.request('/data/3.json', { category: 'searchIndex' });

  await Promise.resolve();
  assert.deepEqual(active, ['/data/1.json'], 'only 1 request may be active with maxConcurrency=1');

  ctrl2.abort('cancel-queued');
  await assert.rejects(p2, /Aborted/);

  resolvers[0]();
  await p1;
  await Promise.resolve();
  assert.deepEqual(active, ['/data/1.json', '/data/3.json'], 'queued request 3 runs after 1 finishes while cancelled 2 is skipped');
  resolvers[1]();
  await p3;
});
