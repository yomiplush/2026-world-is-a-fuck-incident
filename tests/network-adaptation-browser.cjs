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

    // 4. Rebirth 2.0 Sectored Cockpit (/search.html): loads ONLY manifest + latest week sector!
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const requests = [];
      page.on('request', req => requests.push(req.url()));

      await page.goto(BASE + '/search.html?mode=standard', { waitUntil: 'networkidle' });
      assert.ok(requests.some(u => u.includes('/data/sectors/manifest.ja.json')), 'Cockpit must load tiny sector manifest');
      assert.ok(requests.some(u => u.includes('/data/sectors/week/2026-W49.')), 'Cockpit must load ONLY latest week sector initially');
      assert.equal(requests.some(u => u.includes('/data/search-index.json')), false, 'Cockpit must NOT fetch monolithic 97KB search-index.json');
      assert.equal(requests.some(u => u.includes('/data/sectors/week/2026-W48.')), false, 'Cockpit must NOT pre-download past week sector');

      // Clicking a past sector downloads ONLY that 1 sector on demand
      await page.click('button[data-sector-id="2026-W48"]');
      await page.waitForSelector('button[data-sector-id="2026-W48"][data-state="loaded"]');
      assert.ok(requests.some(u => u.includes('/data/sectors/week/2026-W48.')), 'Clicking 2026-W48 must fetch that sector on demand');

      // Filter by CVE-2026-87887 in all loaded sectors
      await page.click('#ib-sector-strip button:first-child');
      await page.fill('#search-q', 'CVE-2026-87887');
      await page.waitForTimeout(180);
      const countText = await page.textContent('#search-count');
      assert.ok(countText.includes('1件'), 'Search filter should narrow to CVE-2026-87887: ' + countText);

      // Slide-over Detail Drawer opens & closes with Escape
      await page.click('.advisory-card .ib-card-action:last-child');
      assert.equal(await page.isVisible('#ib-detail-backdrop'), true, 'Detail drawer must open');
      await page.keyboard.press('Escape');
      assert.equal(await page.isVisible('#ib-detail-backdrop'), false, 'Escape must close detail drawer');

      // Command Palette opens with / & closes with Escape
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('/');
      assert.equal(await page.isVisible('#ib-cmd-backdrop'), true, 'Command palette must open on /');
      await page.keyboard.press('Escape');
      assert.equal(await page.isVisible('#ib-cmd-backdrop'), false, 'Escape must close command palette');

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
