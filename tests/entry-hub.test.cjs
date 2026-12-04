const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('entry-navigation.json defines all 7 primary hub nodes with JA/EN labels', () => {
  const cfg = JSON.parse(fs.readFileSync('content/entry-navigation.json', 'utf8'));
  assert.equal(cfg.nodes.length, 7);
  const slots = cfg.nodes.map(n => n.slot);
  assert.deepEqual(slots, ['center', 'top', 'top-right', 'bottom-right', 'bottom', 'bottom-left', 'top-left']);
  for (const node of cfg.nodes) {
    assert.ok(node.ja.title && node.en.title, node.id + ' must have JA and EN titles');
    assert.ok(node.icon, node.id + ' must specify bespoke SVG icon');
  }
});

test('site/index.html renders inline SVG sprite, semantic hub nodes, hidden boot splash, and profile selector', () => {
  const html = fs.readFileSync('site/index.html', 'utf8');
  assert.ok(html.includes('<!-- entry-hub:start -->'));
  assert.ok(html.includes('class="ib-icon-sprite"'));
  for (const ico of ['desk', 'latest', 'map3d', 'impact', 'ultralite', 'archive', 'research', 'language', 'about', 'profile']) {
    assert.ok(html.includes(`id="ib-ico-${ico}"`), 'missing inline SVG symbol: ' + ico);
  }
  assert.ok(html.includes('id="ib-boot"'));
  assert.ok(html.includes('id="ib-boot-skip"'));
  assert.ok(html.includes('id="ib-profile-select"'));
  for (const opt of ['auto', 'full', 'reduced', 'ultralight']) {
    assert.ok(html.includes(`value="${opt}"`), 'missing profile option: ' + opt);
  }
  const latest = JSON.parse(fs.readFileSync('data/latest.json', 'utf8'));
  assert.ok(html.includes(`datetime="${latest.cutoff_jst}"`), 'header must display dynamic latest cutoff timestamp');
});

test('terminal-boot.js respects bypass, reduced-motion, reduced profile, saveData, and tab session', () => {
  function loadBoot(env) {
    const scope = {
      window: {
        matchMedia: () => ({ matches: Boolean(env.reducedMotion) }),
        sessionStorage: env.storage || { getItem: () => env.seen ? '1' : null, setItem: () => {} }
      },
      document: { documentElement: { dataset: { ibProfile: env.profile || 'full' } } },
      navigator: { connection: env.connection || null },
      performance: { getEntriesByType: () => [{ type: env.navType || 'navigate' }] }
    };
    vm.runInNewContext(fs.readFileSync('src/ui/terminal-boot.js', 'utf8'), scope);
    return scope.window.IB_TERMINAL_BOOT;
  }

  assert.equal(loadBoot({}).shouldRun({ bypass: false, profile: 'full' }), true);
  assert.equal(loadBoot({}).shouldRun({ bypass: true, profile: 'full' }), false);
  assert.equal(loadBoot({ reducedMotion: true }).shouldRun({ bypass: false, profile: 'full' }), false);
  assert.equal(loadBoot({ seen: true }).shouldRun({ bypass: false, profile: 'full' }), false);
  assert.equal(loadBoot({ navType: 'back_forward' }).shouldRun({ bypass: false, profile: 'full' }), false);
  assert.equal(loadBoot({ profile: 'reduced' }).shouldRun({ bypass: false, profile: 'reduced' }), false);
  assert.equal(loadBoot({ connection: { saveData: true } }).shouldRun({ bypass: false, profile: 'full' }), false);
  assert.equal(loadBoot({ connection: { effectiveType: '2g' } }).shouldRun({ bypass: false, profile: 'full' }), false);
  // Storage throwing SecurityError must not throw
  const throwingStorage = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('SecurityError'); } };
  assert.equal(loadBoot({ storage: throwingStorage }).shouldRun({ bypass: false, profile: 'full' }), true);
});
