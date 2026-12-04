/* Intelligence hub entry controller & lazy loader for the 3D briefing.
   Before entering 3D mode: no scene data, renderer, Canvas allocation or music fetch.
   Deep links/static exports go straight to the requested briefing. */
(function initEntry() {
  'use strict';
  // Previous HTML may still request this editable URL after a deployment.
  // Keep that route working even though new HTML loads a separate guard.
  if (!window.PLATFORM) {
    const support = document.createElement('script');
    support.src = './platform.js';
    support.onload = () => { support.remove(); initEntry(); };
    support.onerror = () => {
      const requested = (location.search.match(/[?&]lang=([^&#]*)/) || [])[1] || navigator.language || '';
      location.replace(requested.indexOf('ja') === 0 ? '/briefing' : '/briefing.en');
    };
    document.head.appendChild(support);
    return;
  }
  if (!window.PLATFORM.essential()) return;
  const cover = document.getElementById('cover');
  const app = document.getElementById('app');
  const button = document.getElementById('btn-start');
  const query = new URLSearchParams(location.search);
  const deep = Number((location.hash.match(/(\d+)/) || [])[1] || query.get('scene'));
  const skipUnlock = query.get('skip-unlock') === '1' || query.get('unlock') === '0';
  const bypass = query.get('still') === '1' || deep > 0 || skipUnlock;
  const requestedMode = window.ANDE ? window.ANDE.getMode() : null;
  const effectiveProfile = window.ANDE && typeof window.ANDE.getProfile === 'function' ? window.ANDE.getProfile() : null;
  const stayHere = query.get('stay') === '1';
  const shouldRouteUltraLite = !deep && !bypass && !stayHere && (
    requestedMode === 'ULTRA_LITE' ||
    query.get('profile') === 'ultralight' ||
    (requestedMode === 'AUTO' && effectiveProfile === 'ULTRA_LITE')
  );
  const shouldRouteLite = !deep && !bypass && !stayHere && requestedMode === 'LITE';
  if (shouldRouteUltraLite) {
    const langNow = ((query.get('lang') || navigator.language || '').startsWith('ja') ? 'ja' : 'en');
    location.replace(langNow === 'ja' ? '/ultra-lite/' : '/ultra-lite/en/');
    return;
  }
  if (shouldRouteLite) {
    const langNow = ((query.get('lang') || navigator.language || '').startsWith('ja') ? 'ja' : 'en');
    location.replace(langNow === 'ja' ? '/lite/' : '/lite/en/');
    return;
  }

  const reduced = window.PLATFORM.media('(prefers-reduced-motion: reduce)');
  const files = typeof BRIEFING_MOTION_FILE !== 'undefined' ? [BRIEFING_MOTION_FILE] :
    ['data.js?v=20261028devices', 'chronology.js?v=20261027seamless', 'render.js?v=20261028devices', 'rig3d.js?v=20261028devices', 'visuals.js?v=202610271847', 'app.js?v=20261028devices'];
  const loaded = new Map(), preloads = [];
  let failedInitializations = 0;
  let motionTimer = 0;
  let state = bypass ? 'loading' : 'locked', start = null, pending = null;
  let resolveReady;
  const connected = new Promise(resolve => { resolveReady = resolve; });

  let language = window.BRIEFING_LANGUAGE ? window.BRIEFING_LANGUAGE.resolve() :
    ((query.get('lang') || navigator.language || '').startsWith('ja') ? 'ja' : 'en');

  function applyLanguage(lang) {
    language = lang === 'en' ? 'en' : 'ja';
    document.documentElement.lang = language;
    for (const link of document.querySelectorAll('[data-entry-ja]')) {
      const titleEl = link.querySelector('.ib-node-title');
      const nextText = link.getAttribute('data-entry-' + language);
      if (nextText) {
        if (titleEl) titleEl.textContent = nextText;
        else link.textContent = nextText;
      }
      const metaEl = link.querySelector('.ib-node-meta');
      const nextMeta = link.getAttribute('data-meta-' + language);
      if (metaEl && nextMeta) metaEl.textContent = nextMeta;
      const label = link.getAttribute('data-entry-' + language + '-label');
      if (label) link.setAttribute('aria-label', label);
      const href = link.getAttribute('data-entry-' + language + '-href');
      if (href) link.href = href;
    }
    for (const el of document.querySelectorAll('[data-i18n-ja]')) {
      const val = el.getAttribute('data-i18n-' + language);
      if (val) el.textContent = val;
    }
    for (const btn of document.querySelectorAll('.ib-lang-btn[data-lang-choice]')) {
      const active = btn.getAttribute('data-lang-choice') === language;
      btn.setAttribute('aria-current', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    }
    if (button) {
      button.setAttribute('aria-label', language === 'ja' ? '解錠してブリーフィングを開く' : 'Unlock the briefing');
      button.disabled = false;
    }
  }

  applyLanguage(language);

  // Live language switching on hub without full reload (links still work with JS off)
  for (const btn of document.querySelectorAll('.ib-lang-btn[data-lang-choice]')) {
    btn.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      const nextLang = btn.getAttribute('data-lang-choice');
      if (!nextLang || nextLang === language) return;
      applyLanguage(nextLang);
      try {
        if (window.PRIVACY && typeof window.PRIVACY.setLanguage === 'function') {
          window.PRIVACY.setLanguage(nextLang);
        }
      } catch (_) { /* optional */ }
      try {
        const u = new URL(location.href);
        u.searchParams.set('lang', nextLang);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (_) { /* optional */ }
    });
  }

  // Initialize adaptive presentation profile (Auto / Full / Reduced / Ultralight)
  const profileApi = typeof window.IB_PROFILE_INIT === 'function' ? window.IB_PROFILE_INIT() : null;
  const activeProfile = profileApi ? profileApi.getProfile() : 'full';

  // Isolate hidden 3D stage from assistive tech while hub cover is active
  if (!bypass && app) {
    app.setAttribute('aria-hidden', 'true');
    app.inert = true;
  }

  // Launch progressive-enhancement terminal boot splash on standard homepage
  if (!bypass && window.IB_TERMINAL_BOOT && typeof window.IB_TERMINAL_BOOT.run === 'function') {
    window.IB_TERMINAL_BOOT.run({
      bypass,
      language,
      profile: activeProfile
    });
  }

  function scriptURL(file) {
    return './' + file + (failedInitializations
      ? (file.includes('?') ? '&' : '?') + 'entry-retry=' + failedInitializations : '');
  }
  function script(file) {
    if (loaded.has(file)) return loaded.get(file);
    const promise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = scriptURL(file); s.async = false;
      s.onload = () => { s.remove(); resolve(); };
      s.onerror = () => { s.remove(); loaded.delete(file); reject(new Error('Unable to load ' + file)); };
      document.head.appendChild(s);
    });
    loaded.set(file, promise);
    return promise;
  }
  function prepare() {
    if (pending) return pending;
    try {
      if (!document.getElementById('scene').getContext('2d')) throw new Error('Canvas unavailable');
    } catch (_) {
      location.replace(window.PLATFORM.readingURL());
      return new Promise(() => {});
    }
    for (const file of files) {
      const link = document.createElement('link');
      link.rel = 'preload'; link.as = 'script'; link.href = scriptURL(file);
      document.head.appendChild(link); preloads.push(link);
    }
    const cleanup = () => { preloads.splice(0).forEach(link => link.remove()); };
    pending = files.reduce((chain, file) => chain.then(() => script(file)), Promise.resolve())
      .then(() => {
        if (!start) { loaded.clear(); failedInitializations++; throw new Error('Briefing initialization failed'); }
        return connected;
      }).then(value => { cleanup(); return value; }, error => { cleanup(); throw error; });
    return pending;
  }
  function visibility() {
    if (cover) cover.classList.toggle('entry-asleep', document.hidden);
    if (window.AUDIO) window.AUDIO.setVisible(!document.hidden);
  }
  function finish() {
    state = 'ready';
    clearTimeout(motionTimer); motionTimer = 0;
    document.removeEventListener('visibilitychange', visibility);
    document.body.classList.remove('entry-locked');
    if (app) {
      app.removeAttribute('aria-hidden');
      app.inert = false;
    }
    if (cover) {
      cover.classList.add('hidden');
      cover.setAttribute('aria-hidden', 'true');
      cover.classList.remove('unlocking', 'entry-waiting');
    }
    if (button) button.disabled = true;
    if (!bypass && start) start();
  }
  function fail() {
    state = 'failed'; pending = null;
    clearTimeout(motionTimer); motionTimer = 0;
    if (cover) {
      cover.classList.remove('unlocking', 'entry-waiting');
      cover.classList.add('entry-error');
    }
    if (button) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.setAttribute('aria-label', language === 'ja' ? '再試行' : 'Retry');
    }
    if (window.AUDIO) window.AUDIO.setVisible(false);
  }
  function open() {
    if (state === 'unlocking' || state === 'ready') return;
    state = 'unlocking';
    if (cover) {
      cover.classList.remove('entry-error');
      cover.classList.add('unlocking');
    }
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
    }
    if (window.AUDIO && window.AUDIO.on) {
      window.AUDIO.setVisible(!document.hidden);
      window.AUDIO.init();
      window.AUDIO.sfx('crack');
    }
    const duration = reduced.matches ? 0 : 240;
    const motion = new Promise(resolve => {
      motionTimer = setTimeout(() => {
        if (cover) cover.classList.add('entry-waiting');
        resolve();
      }, duration);
    });
    Promise.all([prepare(), motion]).then(() => {
      if (window.AUDIO) window.AUDIO.sfx('confirm');
      finish();
    }).catch(fail);
  }

  window.ENTRY = {
    bypass,
    open,
    ready(callback) { start = callback; resolveReady(); },
    get state() { return state; }
  };

  if (button) button.addEventListener('click', open);
  for (const motionLink of document.querySelectorAll('a.entry-motion')) {
    motionLink.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      try {
        const dest = new URL(motionLink.href, location.href);
        if (dest.hash) {
          history.replaceState(null, '', dest.pathname + dest.search + dest.hash);
        }
      } catch (_) { /* ignore */ }
      if (window.AUDIO && !window.AUDIO.on) {
        try {
          window.AUDIO.on = true;
          window.AUDIO.setVisible(!document.hidden);
          window.AUDIO.init();
          const audioOn = Boolean(window.AUDIO.on);
          const btnAudio = document.getElementById('btn-audio');
          if (btnAudio) {
            btnAudio.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
            btnAudio.textContent = audioOn ? 'SOUND ON' : 'SOUND OFF';
          }
        } catch (_) { /* audio optional */ }
      }
      open();
    });
  }
  window.addEventListener('hashchange', () => {
    const targetScene = Number((location.hash.match(/(\d+)/) || [])[1] || 0);
    if (targetScene > 0 && state === 'locked') open();
  });
  document.addEventListener('visibilitychange', visibility);

  if (bypass) {
    if (cover) {
      cover.classList.add('hidden');
      cover.setAttribute('aria-hidden', 'true');
    }
    prepare().then(finish).catch(() => {
      if (cover) {
        cover.classList.remove('hidden');
        cover.removeAttribute('aria-hidden');
      }
      fail();
    });
  }
})();
