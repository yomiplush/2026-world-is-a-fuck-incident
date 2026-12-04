#!/usr/bin/env node
/**
 * Infosec Briefing 2.0 fast local dev server with auto-rebuild watcher (~150ms).
 */
'use strict';
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const site = path.join(root, 'site');
const PORT = Number(process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.opus': 'audio/ogg',
  '.mp3': 'audio/mpeg'
};

let timer = 0;
function scheduleRebuild(changed) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const t0 = Date.now();
    try {
      execFileSync(process.execPath, [path.join(root, 'tools/build-assets.cjs')], { stdio: 'inherit' });
      console.log(`[dev] rebuilt assets in ${Date.now() - t0}ms (${changed})`);
    } catch (err) {
      console.error('[dev] rebuild failed:', err.message);
    }
  }, 120);
}

for (const dir of ['src/styles', 'src/ui', 'packages/ande/src']) {
  const full = path.join(root, dir);
  if (fs.existsSync(full)) {
    fs.watch(full, { recursive: true }, (_ev, file) => {
      if (file) scheduleRebuild(path.join(dir, file));
    });
  }
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let filePath = path.join(site, urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
    filePath = filePath + '.html';
  }
  if (!filePath.startsWith(site) || !fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[dev] Infosec Briefing 2.0 serving http://127.0.0.1:${PORT}/ (watching src/ and packages/ande/src/)`);
});
