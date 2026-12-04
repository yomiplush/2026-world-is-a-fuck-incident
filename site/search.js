/**
 * @fileoverview Search-first intelligence hub client (Phase 4).
 * Progressively enhances /search and /search.en using ANDE-gated index loading.
 * Strictly builds DOM nodes with textContent (zero innerHTML on untrusted advisory data).
 */
(function () {
  'use strict';

  const PAGE_SIZE = 25;
  const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const indexUrl = isEn ? '/data/search-index.en.json' : '/data/search-index.json';

  const qInput = document.getElementById('search-q');
  const scopeSelect = document.getElementById('filter-scope');
  const statusSelect = document.getElementById('filter-status');
  const patchSelect = document.getElementById('filter-patch');
  const vendorSelect = document.getElementById('filter-vendor');
  const dateSelect = document.getElementById('filter-date');
  const countEl = document.getElementById('search-count');
  const resultsEl = document.getElementById('search-results');
  const pagerEl = document.getElementById('search-pager');

  if (!qInput || !resultsEl) return;

  let records = [];
  let filtered = [];
  let page = 1;
  let loaded = false;

  const copy = isEn ? {
    loading: 'Loading search index…',
    blocked: 'Full search index deferred by current low-bandwidth profile. Showing latest advisories; switch to STANDARD+ or use Ultra-Lite paginated DB.',
    error: 'Could not load search index. Showing latest static advisories.',
    showing: 'Showing {start}–{end} of {total} advisories',
    empty: 'No advisories match your current filters.',
    action: 'Action / Mitigation',
    sources: 'Primary sources',
    permalink: 'Direct link',
    prev: 'Previous',
    next: 'Next',
    badgeNew: '[NEW]',
    badgeHist: '[HISTORICAL]',
    badgeKev: '[CISA KEV]',
    badgeMalware: '[MALWARE]',
    badgePatched: '[PATCH AVAILABLE]',
    badgeMitigation: '[MITIGATION]'
  } : {
    loading: '検索インデックスを読み込み中…',
    blocked: '低速回線プロファイルのため全件検索インデックスの取得を保留しました。最新アドバイザリを表示中です（STANDARD以上で全件検索可／超軽量分割DBも利用可能）。',
    error: '検索インデックスを取得できませんでした。静的な最新アドバイザリを表示中です。',
    showing: '{total}件中 {start}〜{end}件を表示',
    empty: '条件に一致するアドバイザリはありません。',
    action: '確認・対策',
    sources: '一次資料',
    permalink: '固定リンク',
    prev: '前へ',
    next: '次へ',
    badgeNew: '[新規・更新]',
    badgeHist: '[継続・過去]',
    badgeKev: '[悪用確認 KEV]',
    badgeMalware: '[マルウェア]',
    badgePatched: '[修正あり]',
    badgeMitigation: '[回避策あり]'
  };

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (!s || /[\x00-\x1f\x7f\\]/.test(s)) return '#';
    if (s.startsWith('https://') || s.startsWith('http://')) return s;
    if (s.startsWith('/') && !s.startsWith('//')) return s;
    return '#';
  }

  function badge(text, cls) {
    const span = document.createElement('span');
    span.className = 'badge ' + cls;
    span.textContent = text;
    return span;
  }

  function renderCard(rec) {
    const isNew = rec.kind === 'delta' || rec.kind === 'reference-only';
    const art = document.createElement('article');
    art.className = 'advisory-card';
    art.id = rec.id;
    art.dataset.kev = rec.kev ? 'true' : 'false';
    art.dataset.scope = isNew ? 'new' : 'historical';

    const badges = document.createElement('div');
    badges.className = 'badge-row';
    badges.appendChild(badge(isNew ? copy.badgeNew : copy.badgeHist, isNew ? 'badge-new' : ''));
    if (rec.kev) badges.appendChild(badge(copy.badgeKev + (rec.kevDue ? ' ' + rec.kevDue : ''), 'badge-kev'));
    if (rec.malware) badges.appendChild(badge(copy.badgeMalware, 'badge-kev'));
    if (rec.patch === 'patched') badges.appendChild(badge(copy.badgePatched, 'badge-patch'));
    else if (rec.patch === 'mitigation') badges.appendChild(badge(copy.badgeMitigation, 'badge-patch'));
    if (rec.ids && rec.ids.length) {
      badges.appendChild(badge(rec.ids.slice(0, 3).join(', '), 'badge-cve'));
    }
    if (rec.time) badges.appendChild(badge(rec.time, ''));

    const h3 = document.createElement('h3');
    h3.textContent = rec.title || rec.id;

    const pBody = document.createElement('p');
    pBody.textContent = rec.summary || '';

    const pAction = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = copy.action + ': ';
    pAction.append(strong, document.createTextNode(rec.action || ''));

    const pSrc = document.createElement('p');
    pSrc.className = 'advisory-sources';
    pSrc.appendChild(document.createTextNode(copy.sources + ': '));
    const dbHref = (isEn ? '/database.en#' : '/database#') + encodeURIComponent(rec.id);
    const perm = document.createElement('a');
    perm.href = dbHref;
    perm.textContent = copy.permalink;
    pSrc.appendChild(perm);

    const sources = rec.sources || [];
    for (let i = 0; i < sources.length; i++) {
      const a = document.createElement('a');
      a.href = safeUrl(sources[i].url);
      a.rel = 'noopener noreferrer';
      a.textContent = sources[i].name || sources[i].url;
      pSrc.appendChild(a);
    }

    art.append(badges, h3, pBody, pAction, pSrc);
    return art;
  }

  function populateFacets() {
    const vendors = new Set();
    const dates = new Set();
    for (let i = 0; i < records.length; i++) {
      if (records[i].vendor) vendors.add(records[i].vendor);
      if (records[i].date) dates.add(records[i].date.slice(0, 7));
    }
    Array.from(vendors).sort().forEach(function (v) {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      vendorSelect.appendChild(opt);
    });
    Array.from(dates).sort().reverse().forEach(function (d) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d;
      dateSelect.appendChild(opt);
    });
  }

  function applyFilters(resetPage) {
    if (!loaded) return;
    if (resetPage) page = 1;
    const q = (qInput.value || '').trim().toLowerCase();
    const scope = scopeSelect.value;
    const status = statusSelect.value;
    const patch = patchSelect.value;
    const vendor = vendorSelect.value;
    const date = dateSelect.value;

    filtered = records.filter(function (r) {
      const isNew = r.kind === 'delta' || r.kind === 'reference-only';
      if (scope === 'new' && !isNew) return false;
      if (scope === 'historical' && isNew) return false;
      if (status === 'kev' && !r.kev) return false;
      if (status === 'malware' && !r.malware) return false;
      if (status === 'confirmed' && r.certainty !== 'confirmed-publication') return false;
      if (patch && r.patch !== patch) return false;
      if (vendor && r.vendor !== vendor) return false;
      if (date && (!r.date || r.date.indexOf(date) !== 0)) return false;
      if (q) {
        const hay = ((r.title || '') + ' ' + (r.summary || '') + ' ' + (r.action || '') + ' ' + (r.ids || []).join(' ') + ' ' + (r.vendor || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    renderPage();
  }

  function renderPage() {
    resultsEl.textContent = '';
    pagerEl.textContent = '';
    if (!filtered.length) {
      countEl.textContent = copy.empty;
      return;
    }
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    countEl.textContent = copy.showing
      .replace('{start}', String(start + 1))
      .replace('{end}', String(start + slice.length))
      .replace('{total}', String(filtered.length));

    const frag = document.createDocumentFragment();
    for (let i = 0; i < slice.length; i++) {
      frag.appendChild(renderCard(slice[i]));
    }
    resultsEl.appendChild(frag);

    if (totalPages > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ande-btn';
      prevBtn.textContent = copy.prev;
      prevBtn.disabled = page <= 1;
      prevBtn.addEventListener('click', function () { page -= 1; renderPage(); resultsEl.scrollIntoView({ behavior: 'auto' }); });

      const info = document.createElement('span');
      info.textContent = page + ' / ' + totalPages;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ande-btn';
      nextBtn.textContent = copy.next;
      nextBtn.disabled = page >= totalPages;
      nextBtn.addEventListener('click', function () { page += 1; renderPage(); resultsEl.scrollIntoView({ behavior: 'auto' }); });

      pagerEl.append(prevBtn, info, nextBtn);
    }
  }

  function loadIndex(explicitUserAction) {
    if (loaded) return;
    countEl.textContent = copy.loading;
    const fetcher = window.ANDE && typeof window.ANDE.request === 'function'
      ? window.ANDE.request(indexUrl, {
          category: 'searchIndex',
          estimatedEncodedBytes: 65000,
          estimatedRawBytes: 260000,
          explicitUserAction: !!explicitUserAction
        })
      : fetch(indexUrl).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });

    fetcher.then(function (payload) {
      records = Array.isArray(payload.records) ? payload.records : [];
      loaded = true;
      populateFacets();
      applyFilters(true);
    }).catch(function (err) {
      if (err && err.code === 'ANDE_BLOCKED') {
        countEl.textContent = copy.blocked;
      } else {
        countEl.textContent = copy.error;
      }
    });
  }

  const params = new URLSearchParams(location.search);
  if (params.get('q')) qInput.value = params.get('q');

  qInput.addEventListener('input', function () {
    if (!loaded) loadIndex(true);
    else applyFilters(true);
  });
  [scopeSelect, statusSelect, patchSelect, vendorSelect, dateSelect].forEach(function (el) {
    el.addEventListener('change', function () {
      if (!loaded) loadIndex(true);
      else applyFilters(true);
    });
  });

  if (window.ANDE && typeof window.ANDE.subscribe === 'function') {
    window.ANDE.subscribe(function (ev) {
      if (!loaded && ev && ev.profile && ev.profile !== 'ULTRA_LITE' && ev.profile !== 'LITE') {
        loadIndex(false);
      }
    });
  }

  // Only auto-load the search index if ANDE permits it (STANDARD+); otherwise keep static HTML fast.
  if (!window.ANDE || window.ANDE.canLoad('searchIndex', { encodedBytes: 65000 }).allowed) {
    loadIndex(false);
  } else {
    countEl.textContent = copy.blocked;
  }
})();
