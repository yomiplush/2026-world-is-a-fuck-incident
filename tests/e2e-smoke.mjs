#!/usr/bin/env node
/**
 * Self-contained headless Chromium E2E & accessibility smoke test (zero npm browser deps).
 * Verifies /ultra-lite/, /search (sectored loading, partial-search clarity, drawer focus trap & inert,
 * multi-sector CVE pinpoint), and /?still=1#1 (3D briefing safe DOM rendering & zero runtime errors).
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function startServer() {
  const server = http.createServer((req, res) => {
    const clean = new URL(req.url, 'http://127.0.0.1').pathname;
    let rel = clean.replace(/^\/+/, '');
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    let full = path.resolve(SITE, rel);
    if (!full.startsWith(SITE)) { res.writeHead(403); res.end(); return; }
    if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      const htmlAlt = full + '.html';
      if (fs.existsSync(htmlAlt)) full = htmlAlt;
      else { res.writeHead(404); res.end('Not found'); return; }
    }
    const ext = path.extname(full);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

function findChrome() {
  for (const bin of [process.env.CHROME_BIN, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) {
    if (bin && fs.existsSync(bin)) return bin;
  }
  throw new Error('No Chromium/Chrome binary found');
}

async function launchChromium(cdpPort) {
  const bin = findChrome();
  const proc = spawn(bin, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    `--remote-debugging-port=${cdpPort}`,
    'about:blank'
  ], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${cdpPort}/json`);
      const targets = await res.json();
      const page = targets.find(t => t.type === 'page');
      if (page) return { proc, wsUrl: page.webSocketDebuggerUrl };
    } catch (_) {}
    await new Promise(r => setTimeout(r, 100));
  }
  proc.kill('SIGKILL');
  throw new Error('Chromium CDP failed to start');
}

const pause = ms => new Promise(r => setTimeout(r, ms));

const { server, port } = await startServer();
const cdpPort = 9240 + (process.pid % 500);
const { proc, wsUrl } = await launchChromium(cdpPort);

const ws = new WebSocket(wsUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
let seq = 0;
const pending = new Map();
const exceptions = [];
const requests = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) {
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
  } else if (m.method === 'Runtime.exceptionThrown') {
    exceptions.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
  } else if (m.method === 'Network.requestWillBeSent') {
    requests.push(m.params.request.url);
  }
};
const cdp = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evalJs = async expr => {
  const r = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};

try {
  await cdp('Runtime.enable');
  await cdp('Page.enable');
  await cdp('Network.enable');
  await cdp('Network.setCacheDisabled', { cacheDisabled: true });

  // 1. /ultra-lite/ — zero JS requests, semantic HTML readable immediately
  requests.length = 0;
  exceptions.length = 0;
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/ultra-lite/` });
  await pause(400);
  const ultraReqs = requests.filter(u => u.includes(`127.0.0.1:${port}`));
  const ultraJs = ultraReqs.filter(u => u.endsWith('.js'));
  const ultraText = await evalJs('document.querySelector("main")?.textContent?.trim()?.length || 0');
  assert.equal(ultraJs.length, 0, '/ultra-lite/ must issue 0 JS requests');
  assert.ok(ultraText > 200, '/ultra-lite/ must contain readable security content');
  assert.equal(exceptions.length, 0, '/ultra-lite/ must have 0 runtime exceptions');

  // 2. /search — sectored initial delivery, explicit partial status, drawer focus trap + inert, multi-sector CVE pinpoint
  requests.length = 0;
  exceptions.length = 0;
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/search` });
  for (let i = 0; i < 40; i++) {
    await pause(80);
    const loadedBtns = await evalJs('document.querySelectorAll("#ib-sector-strip .ib-sector-btn[data-state=\'loaded\']").length');
    if (loadedBtns > 0) break;
  }
  await pause(200);
  const initialSectorReqs = requests.filter(u => u.includes('/data/sectors/week/') || u.includes('/data/sectors/month/'));
  assert.equal(initialSectorReqs.length, 1, 'initial /search must load ONLY the latest week sector');
  assert.match(initialSectorReqs[0], /2026-W49/, 'initial sector must be 2026-W49');

  const countText = await evalJs('document.getElementById("search-count")?.textContent || ""');
  assert.match(countText, /読込済みセクター内検索|未読込/, 'partial search status must be explicit');

  // Open detail drawer and verify inert background isolation + Escape restoration
  const drawerCheck = await evalJs(`(() => {
    const btn = document.querySelector('.advisory-card .ib-card-action:last-child');
    if (!btn) return { ok: false, reason: 'no detail button' };
    btn.focus();
    btn.click();
    const shell = document.querySelector('.ib-shell');
    const openBackdrop = !document.getElementById('ib-detail-backdrop').hidden;
    const isolated = shell.getAttribute('aria-hidden') === 'true' && shell.inert === true;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const closedBackdrop = document.getElementById('ib-detail-backdrop').hidden;
    const restored = shell.getAttribute('aria-hidden') === null && shell.inert === false && document.activeElement === btn;
    return { ok: openBackdrop && isolated && closedBackdrop && restored, openBackdrop, isolated, closedBackdrop, restored };
  })()`);
  assert.equal(drawerCheck.ok, true, 'drawer modal isolation & Escape focus restoration failed: ' + JSON.stringify(drawerCheck));

  // Pinpoint multi-sector CVE-2026-103406 (spans 2026-W48 and 2026-10-p*)
  await evalJs(`(() => {
    const inp = document.getElementById('search-q');
    inp.value = 'CVE-2026-103406';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  for (let i = 0; i < 40; i++) {
    await pause(100);
    const matched = await evalJs('document.querySelectorAll(".advisory-card").length');
    if (matched >= 2) break;
  }
  const multiCveCount = await evalJs('document.querySelectorAll(".advisory-card").length');
  assert.ok(multiCveCount >= 2, `CVE-2026-103406 must load both sectors and render >=2 records, got ${multiCveCount}`);
  assert.equal(exceptions.length, 0, '/search must have 0 runtime exceptions: ' + exceptions.join('; '));

  // 3. /?still=1#1 — 3D briefing boot, safe DOM rendering, rel="noopener noreferrer", and Web Vitals snapshot
  requests.length = 0;
  exceptions.length = 0;
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/?lang=en&still=1#1` });
  for (let i = 0; i < 60; i++) {
    await pause(80);
    const booted = await evalJs('window.__booted === true && typeof window.__drawErr !== "undefined"');
    if (booted) break;
  }
  const briefingCheck = await evalJs(`(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const sourceLinks = Array.from(document.querySelectorAll('#source-list a'));
    const allRelSafe = sourceLinks.every(a => (a.rel || '').includes('noopener') && (a.rel || '').includes('noreferrer'));
    return {
      booted: window.__booted === true,
      drawErr: window.__drawErr,
      sourceCount: sourceLinks.length,
      allRelSafe,
      dclMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null
    };
  })()`);
  assert.equal(briefingCheck.booted, true, '3D briefing failed to boot');
  assert.equal(briefingCheck.drawErr, null, '3D briefing had draw error: ' + briefingCheck.drawErr);
  assert.ok(briefingCheck.sourceCount > 0 && briefingCheck.allRelSafe, 'all source links must have rel="noopener noreferrer"');
  assert.equal(exceptions.length, 0, '/?still=1#1 must have 0 runtime exceptions: ' + exceptions.join('; '));

  console.log(JSON.stringify({
    ok: true,
    ultraLite: { jsRequests: ultraJs.length, textChars: ultraText },
    search: { initialSectorReqs: initialSectorReqs.length, multiCveCount, drawerIsolated: drawerCheck.ok },
    briefing: briefingCheck
  }));
} finally {
  ws.close();
  proc.kill('SIGTERM');
  server.close();
}
