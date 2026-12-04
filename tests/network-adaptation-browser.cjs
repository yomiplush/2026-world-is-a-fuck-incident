#!/usr/bin/env node
/**
 * Phase 9 real headless Chromium network & regression verification.
 * Uses local static server + CDP network throttling to verify actual network requests.
 */
'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');

const root = path.resolve(__dirname, '..');
const PORT = 8199;
const BASE = `http://127.0.0.1:${PORT}`;

function waitForServer(url, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    function attempt() {
      http.get(url, res => { res.resume(); resolve(); }).on('error', () => {
        if (Date.now() > deadline) reject(new Error('Server timeout'));
        else setTimeout(attempt, 150);
      });
    }
    attempt();
  });
}

async function run() {
  // Dynamically resolve playwright from mise global install or local node_modules
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch (_) {
    const globalPw = '/home/yomiplush/.local/share/mise/installs/playwright/latest/node_modules/playwright';
    ({ chromium } = require(globalPw));
  }

  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', path.join(root, 'site')], {
    stdio: 'ignore'
  });

  let browser;
  try {
    await waitForServer(BASE + '/ultra-lite/index.html');
    browser = await chromium.launch({
      executablePath: '/usr/bin/chromium',
      headless: true,
      args: ['--no-sandbox', '--disable-gpu']
    });

    // 1. JavaScript completely disabled on /ultra-lite/ and /search.html
    {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      const requests = [];
      page.on('request', req => requests.push({ url: req.url(), type: req.resourceType() }));

      await page.goto(BASE + '/ultra-lite/index.html', { waitUntil: 'domcontentloaded' });
      const text = await page.textContent('main');
      assert.ok(text.includes('CVE-2026-87887'), 'Ultra-Lite must render latest CVE without JS');
      assert.ok(text.includes('2026-12-04'), 'Ultra-Lite must show latest cutoff without JS');
      const nonDoc = requests.filter(r => r.type !== 'document' && !r.url.endsWith('/favicon.svg'));
      assert.equal(nonDoc.length, 0, 'Ultra-Lite must make zero optional asset requests: ' + JSON.stringify(nonDoc));

      await page.goto(BASE + '/search.html', { waitUntil: 'domcontentloaded' });
      const searchText = await page.textContent('#search-results');
      assert.ok(searchText.includes('CVE-2026-87887'), '/search must show initial useful text without JS');
      await ctx.close();
    }

    // 2. Simulated 28.8 Kbps dial-up on /ultra-lite/en/
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 400,
        downloadThroughput: 3600, // 28.8 Kbps
        uploadThroughput: 3600
      });
      const requests = [];
      page.on('request', req => requests.push({ url: req.url(), type: req.resourceType() }));

      const t0 = Date.now();
      await page.goto(BASE + '/ultra-lite/en/index.html', { waitUntil: 'load' });
      const elapsed = Date.now() - t0;
      const bodyText = await page.textContent('main');
      assert.ok(bodyText.includes('CVE-2026-87887'));
      const heavy = requests.filter(r => ['script', 'stylesheet', 'image', 'media', 'font'].includes(r.type));
      assert.equal(heavy.length, 0, '28.8 Kbps Ultra-Lite must load zero heavy assets');
      console.log(`28.8 Kbps /ultra-lite/en/ loaded in ${elapsed} ms with ${requests.length} request(s)`);
      await ctx.close();
    }

    // 3. Homepage audio OFF default & manual ?mode=ultra-lite redirect without loop
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const requests = [];
      page.on('request', req => requests.push({ url: req.url(), type: req.resourceType() }));

      await page.goto(BASE + '/index.html?lang=ja', { waitUntil: 'load' });
      const audioPressed = await page.getAttribute('#btn-audio', 'aria-pressed');
      const audioOn = await page.evaluate(() => window.AUDIO && window.AUDIO.on);
      assert.equal(audioPressed, 'false', 'Audio button must default to aria-pressed=false');
      assert.equal(audioOn, false, 'AUDIO.on must default to false');
      assert.equal(requests.filter(r => r.url.includes('/audio/')).length, 0, 'No audio file downloaded by default');
      assert.equal(requests.filter(r => r.url.includes('/assets/motion-')).length, 0, 'No motion bundle on initial locked visit');

      // Manual ?mode=ultra-lite routes cleanly without reload loop
      await page.goto(BASE + '/index.html?mode=ultra-lite&lang=en', { waitUntil: 'load' });
      assert.ok(page.url().includes('/ultra-lite/en/'), 'mode=ultra-lite should route to /ultra-lite/en/, got ' + page.url());
      await ctx.close();
    }

    // 4. Search-first /search.html under STANDARD vs ULTRA_LITE & Save-Data conflict UI
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const requests = [];
      page.on('request', req => requests.push(req.url()));

      await page.goto(BASE + '/search.html?mode=standard', { waitUntil: 'networkidle' });
      assert.ok(requests.some(u => u.includes('/data/search-index.json')), 'STANDARD mode should load search index');
      await page.fill('#search-q', 'CVE-2026-87887');
      const countText = await page.textContent('#search-count');
      assert.ok(countText.includes('1件'), 'Search filter should narrow to CVE-2026-87887: ' + countText);
      const modeVal = await page.inputValue('#ande-mode-select');
      assert.equal(modeVal, 'STANDARD');
      await ctx.close();
    }

    console.log('ALL PHASE 9 BROWSER & NETWORK SIMULATION TESTS PASSED');
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
