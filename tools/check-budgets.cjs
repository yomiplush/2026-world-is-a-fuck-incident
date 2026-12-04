#!/usr/bin/env node
/**
 * CI Performance Budget Gate for Infosec Briefing 2.0.
 * Enforces gzipped payload budgets across Ultra-Lite, Lite, Cockpit, and latest Sector.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.resolve(__dirname, '..');
const site = path.join(root, 'site');

function gzSize(rel) {
  const full = path.join(site, rel);
  if (!fs.existsSync(full)) throw new Error('Missing artifact: site/' + rel);
  return zlib.gzipSync(fs.readFileSync(full), { level: 9 }).length;
}

const manifestJa = JSON.parse(fs.readFileSync(path.join(site, 'data/sectors/manifest.ja.json'), 'utf8'));
const manifestEn = JSON.parse(fs.readFileSync(path.join(site, 'data/sectors/manifest.en.json'), 'utf8'));
const MAX_SECTOR_GZIP = 35 * 1024;

const checks = [
  { name: 'ultra-lite/index.html', actual: gzSize('ultra-lite/index.html'), max: 5 * 1024 },
  { name: 'ultra-lite/en/index.html', actual: gzSize('ultra-lite/en/index.html'), max: 5 * 1024 },
  { name: 'lite/index.html', actual: gzSize('lite/index.html'), max: 20 * 1024 },
  { name: 'text/latest.txt', actual: gzSize('text/latest.txt'), max: 5 * 1024 },
  { name: 'data/sectors/manifest.ja.json', actual: gzSize('data/sectors/manifest.ja.json'), max: 3 * 1024 },
  { name: 'data/sectors/manifest.en.json', actual: gzSize('data/sectors/manifest.en.json'), max: 3 * 1024 },
  { name: 'cockpit.css', actual: gzSize('cockpit.css'), max: 8 * 1024 },
  { name: 'cockpit.js', actual: gzSize('cockpit.js'), max: 14 * 1024 }
];

for (const [lang, m] of [['ja', manifestJa], ['en', manifestEn]]) {
  for (const s of m.sectors || []) {
    if (s.oversizedSingleRecord) continue;
    checks.push({
      name: `sector:${lang}:${s.id}`,
      actual: s.gzipBytes,
      max: MAX_SECTOR_GZIP
    });
  }
}

let failed = 0;
for (const c of checks) {
  const ok = c.actual <= c.max;
  if (!ok) failed++;
  console.log(JSON.stringify({ budget: c.name, gzipBytes: c.actual, maxBytes: c.max, ok }));
}
if (failed) process.exit(1);
