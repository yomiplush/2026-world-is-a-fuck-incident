#!/usr/bin/env node
/**
 * Zero-dependency linter & security hygiene check for Infosec Briefing 2.0.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const errors = [];

const jsFiles = [
  ...fs.readdirSync(path.join(root, 'packages/ande/src')).map(f => 'packages/ande/src/' + f),
  ...(fs.existsSync(path.join(root, 'src/ui')) ? fs.readdirSync(path.join(root, 'src/ui')).map(f => 'src/ui/' + f) : []),
  'site/ande-ui.js',
  'site/search.js',
  'site/entry.js',
  'site/audio.js',
  'tools/build-assets.cjs',
  'tools/lint.cjs'
];

for (const rel of jsFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  try {
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`JS syntax error in ${rel}: ${err.stderr ? err.stderr.toString().trim() : err.message}`);
  }
  const src = fs.readFileSync(full, 'utf8');
  if (rel.startsWith('packages/ande/') || rel.startsWith('src/ui/') || rel === 'site/ande-ui.js' || rel === 'site/search.js') {
    if (/\beval\s*\(/.test(src) || /\bnew\s+Function\s*\(/.test(src)) {
      errors.push(`Security lint: dynamic code execution disallowed in ${rel}`);
    }
    if (/\.innerHTML\s*=/.test(src)) {
      errors.push(`Security lint: innerHTML assignment disallowed in ${rel} (use textContent/DOM nodes)`);
    }
    if (/google-analytics|googletagmanager|doubleclick|speedtest|fast\.com/i.test(src)) {
      errors.push(`Privacy lint: third-party telemetry/speedtest reference disallowed in ${rel}`);
    }
  }
}

const pyFiles = [
  'tools/build-site.py',
  'tools/build-ultra-lite.py',
  'tools/build-sectors.py',
  'tools/build-search-index.py',
  'tools/normalize-data.py',
  'tools/validate-schemas.py',
  'tools/benchmark-site.py',
  'tools/publish-site.py',
  'tools/entry_icons.py',
  'tools/entry_hub.py'
];
for (const rel of pyFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  try {
    execFileSync('python3', ['-m', 'py_compile', full], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`Python syntax error in ${rel}: ${err.stderr ? err.stderr.toString().trim() : err.message}`);
  }
}

if (errors.length) {
  console.error(JSON.stringify({ ok: false, errorCount: errors.length, errors }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, jsChecked: jsFiles.length, pyChecked: pyFiles.length }));
