/**
 * @fileoverview Infosec Briefing 2.0 Rebirth Command Cockpit Controller.
 * Integrates hybrid time-sectors, spinning loaders with cancel, fade-out/fade-in transitions,
 * session packet meter, slide-over detail drawer, Cmd+K palette, and ANDE budget guards.
 */
(function () {
  'use strict';

  const PAGE_SIZE = 24;
  const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const lang = isEn ? 'en' : 'ja';

  const qInput = document.getElementById('search-q');
  const scopeSelect = document.getElementById('filter-scope');
  const statusSelect = document.getElementById('filter-status');
  const patchSelect = document.getElementById('filter-patch');
  const vendorSelect = document.getElementById('filter-vendor');
  const countEl = document.getElementById('search-count');
  const resultsEl = document.getElementById('search-results');
  const pagerEl = document.getElementById('search-pager');
  const sectorStripEl = document.getElementById('ib-sector-strip');
  const loaderBannerEl = document.getElementById('ib-loader-banner');
  const loaderTextEl = document.getElementById('ib-loader-text');
  const loaderCancelBtn = document.getElementById('ib-loader-cancel');
  const packetMeterEl = document.getElementById('ib-packet-meter');
  const loadAllBtn = document.getElementById('ib-load-all');
  const cmdTriggerBtn = document.getElementById('ib-cmd-open');
  const filterToggleBtn = document.getElementById('ib-filter-toggle');
  const filterPanelEl = document.getElementById('ib-filter-panel');
  const andeToggleBtn = document.getElementById('ib-ande-toggle');
  const andePopoverEl = document.getElementById('ib-ande-popover');

  if (!resultsEl || !window.IB_SECTOR_LOADER) return;

  if (filterToggleBtn && filterPanelEl) {
    filterToggleBtn.addEventListener('click', function () {
      const next = filterPanelEl.hidden;
      filterPanelEl.hidden = !next;
      filterToggleBtn.setAttribute('aria-expanded', String(next));
    });
  }
  if (andeToggleBtn && andePopoverEl) {
    andeToggleBtn.addEventListener('click', function () {
      const next = andePopoverEl.hidden;
      andePopoverEl.hidden = !next;
      andeToggleBtn.setAttribute('aria-expanded', String(next));
    });
  }

  const copy = isEn ? {
    loadingSector: 'Loading sector {label} (~{kb} KB)…',
    loadingIdMap: 'Locating CVE/GHSA across all sectors…',
    loadedMeter: 'Session data: {loaded}/{total} sectors · {kb} KB',
    loadAll: 'Load all remaining ({n} sectors · ~{kb} KB)',
    allLoaded: 'All sectors loaded',
    showingComplete: 'Complete database ({totalSectors}/{totalSectors} sectors) — Showing {start}–{end} of {total} advisories',
    showingPartial: 'Loaded-sector search ({loaded}/{totalSectors} sectors · {rem} unloaded, ~{remKb} KB) — Showing {start}–{end} of {total} advisories',
    emptyComplete: 'No matching advisories in the complete database.',
    emptyPartial: 'No matches in loaded sectors ({loaded}/{totalSectors} loaded · {rem} unloaded, ~{remKb} KB).',
    searchRemaining: 'Search remaining {rem} sectors (~{remKb} KB)',
    cancelled: 'Download cancelled. Showing already loaded sectors.',
    unavailable: 'Could not load sector data. Retry above or open Ultra-Lite database.',
    action: 'Action',
    details: 'Details →',
    copyId: 'Copy',
    copied: 'Copied ✓',
    prev: 'Previous',
    next: 'Next',
    badgeNew: '[NEW]',
    badgeHist: '[TRACKED]',
    badgeKev: '[CISA KEV]',
    badgeMalware: '[MALWARE]',
    badgePatched: '[PATCH]',
    badgeMitigation: '[MITIGATION]',
    loadedTag: 'Loaded',
    allSectors: 'All loaded',
    saveDataConfirm: 'Data Saver is active. Download all remaining sectors (~{kb} KB)?',
    blocked: 'Low-bandwidth profile active: click any sector above to load on demand.'
  } : {
    loadingSector: 'セクター {label} を読み込み中（約 {kb} KB）…',
    loadingIdMap: '全セクターから CVE / GHSA を特定中…',
    loadedMeter: '取得済み: {loaded}/{total} セクター · 約 {kb} KB',
    loadAll: '残り全セクターを一括読込（{n}件 · 約 {kb} KB）',
    allLoaded: '全セクター読込済み',
    showingComplete: '全件検索済み（{totalSectors}/{totalSectors} セクター）— {total}件中 {start}〜{end}件を表示',
    showingPartial: '読込済みセクター内検索（{loaded}/{totalSectors} セクター · 未読込 {rem}件 約{remKb} KB）— {total}件中 {start}〜{end}件を表示',
    emptyComplete: '全セクターを検索しましたが、一致するアドバイザリはありません。',
    emptyPartial: '読込済みセクター（{loaded}/{totalSectors}）内に一致はありません（未読込 {rem}件 · 約{remKb} KB）。',
    searchRemaining: '未読込の {rem} セクターを検索（約 {remKb} KB）',
    cancelled: '読み込みをキャンセルしました（取得済みセクターのみ表示中）。',
    unavailable: 'セクターの取得に失敗しました。再試行するか超軽量版データベースを開いてください。',
    action: '対策',
    details: '詳細・一次資料 →',
    copyId: 'コピー',
    copied: '済 ✓',
    prev: '前へ',
    next: '次へ',
    badgeNew: '[新規・更新]',
    badgeHist: '[継続追跡]',
    badgeKev: '[悪用確認 KEV]',
    badgeMalware: '[マルウェア]',
    badgePatched: '[修正版あり]',
    badgeMitigation: '[回避策あり]',
    loadedTag: '読込済',
    allSectors: '読込済みすべて',
    saveDataConfirm: 'データ節約（Save-Data）が有効です。残りの全セクター（約 {kb} KB）を読み込みますか？',
    blocked: '低速／節約モードのため自動取得を控えています。上のセクターをクリックして必要な期間だけ読み込めます。'
  };

  const drawer = window.IB_DRAWER ? window.IB_DRAWER.createDrawer(isEn) : null;
  const mini3dCanvas = document.getElementById('ib-mini3d');
  const mini3d = (mini3dCanvas && window.IB_MINI3D) ? window.IB_MINI3D.mountWidget(mini3dCanvas) : null;
  let activeSectorFilter = '';
  let filtered = [];
  let page = 1;
  let activeCancelSectorId = null;
  let searchSeq = 0;
  let lastTransferNotice = '';

  function fmtKb(bytes) {
    return (Math.max(0, bytes) / 1024).toFixed(1);
  }

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (!s || /[\x00-\x1f\x7f\\]/.test(s)) return '#';
    if (s.startsWith('https://') || s.startsWith('http://')) return s;
    if (s.startsWith('/') && !s.startsWith('//')) return s;
    return '#';
  }

  const loader = window.IB_SECTOR_LOADER.createSectorLoader({
    lang,
    onStateChange: function (ev) {
      renderSectorStrip();
      updatePacketMeter();
      if (ev.type === 'sector-loading' && ev.sector) {
        activeCancelSectorId = ev.sector.id;
        if (loaderTextEl) {
          loaderTextEl.textContent = copy.loadingSector
            .replace('{label}', ev.sector.label)
            .replace('{kb}', fmtKb(ev.sector.gzipBytes));
        }
        if (loaderBannerEl) loaderBannerEl.hidden = false;
      } else if (ev.type === 'sector-loaded' || ev.type === 'sector-error' || ev.type === 'sector-cancelled' || ev.type === 'cancelled-all') {
        if (!ev.inFlightIds || ev.inFlightIds.length === 0) {
          activeCancelSectorId = null;
          if (loaderBannerEl) loaderBannerEl.hidden = true;
        }
        if (ev.type === 'sector-loaded') {
          lastTransferNotice = '';
          if (mini3d) {
            const loadedRecs = loader.getAllLoadedRecords();
            const kevCount = loadedRecs.filter(function (r) { return r.kev; }).length;
            mini3d.pulseSector(ev.loadedIds ? ev.loadedIds.length : 1, kevCount);
          }
          populateVendors();
          applyFiltersWithFade(true);
        } else if (ev.type === 'sector-cancelled' || ev.type === 'cancelled-all') {
          lastTransferNotice = copy.cancelled;
          renderPage();
        } else if (ev.type === 'sector-error') {
          lastTransferNotice = copy.unavailable;
          renderPage();
        }
      }
    }
  });

  if (loaderCancelBtn) {
    loaderCancelBtn.addEventListener('click', function () {
      if (activeCancelSectorId) loader.cancelSector(activeCancelSectorId);
      else loader.cancelAll();
    });
  }

  function humanSectorLabel(s, idx) {
    if (s.granularity === 'week') {
      const range = s.from && s.to ? (s.from.slice(5).replace('-', '/') + '–' + s.to.slice(5).replace('-', '/')) : s.id;
      if (idx === 0) return (isEn ? 'This week ' : '今週 ') + range;
      if (idx === 1) return (isEn ? 'Last week ' : '先週 ') + range;
      return range;
    }
    return isEn ? ('Archive ' + s.id) : (s.id + ' 月次');
  }

  function updatePacketMeter() {
    const m = loader.getManifest();
    if (!m) return;
    const loadedCount = m.sectors.filter(function (s) { return loader.isLoaded(s.id); }).length;
    const profile = window.ANDE ? window.ANDE.getProfile() : 'STANDARD';
    if (packetMeterEl) {
      packetMeterEl.textContent = (isEn ? 'Net: ' : '通信: ') + fmtKb(loader.getSessionBytes()) + ' KB · ' + profile + ' ▾';
    }
    if (loadAllBtn) {
      const rem = loader.getRemainingStats();
      if (rem.count === 0) {
        loadAllBtn.textContent = copy.allLoaded;
        loadAllBtn.disabled = true;
      } else {
        loadAllBtn.disabled = false;
        loadAllBtn.textContent = (isEn ? 'Load all (+' : '全件 (+') + fmtKb(rem.gzipBytes) + ' KB)';
      }
    }
  }

  function renderSectorStrip() {
    const m = loader.getManifest();
    if (!m || !sectorStripEl) return;
    sectorStripEl.textContent = '';

    // "All loaded" filter button
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'ib-sector-btn';
    allBtn.dataset.active = activeSectorFilter === '' ? 'true' : 'false';
    allBtn.textContent = copy.allSectors;
    allBtn.addEventListener('click', function () {
      activeSectorFilter = '';
      renderSectorStrip();
      applyFiltersWithFade(true);
    });
    sectorStripEl.appendChild(allBtn);

    for (let i = 0; i < m.sectors.length; i++) {
      const s = m.sectors[i];
      const loaded = loader.isLoaded(s.id);
      const loading = loader.isLoading(s.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ib-sector-btn';
      btn.dataset.sectorId = s.id;
      btn.dataset.state = loading ? 'loading' : (loaded ? 'loaded' : 'unloaded');
      btn.dataset.active = activeSectorFilter === s.id ? 'true' : 'false';

      if (loading) {
        const sp = document.createElement('span');
        sp.className = 'ib-spinner';
        sp.setAttribute('aria-hidden', 'true');
        btn.appendChild(sp);
      } else {
        const dot = document.createElement('span');
        dot.setAttribute('aria-hidden', 'true');
        dot.textContent = loaded ? '●' : '○';
        btn.appendChild(dot);
      }

      const lbl = document.createElement('span');
      lbl.textContent = humanSectorLabel(s, i) + ' (' + s.count + ')';
      const sz = document.createElement('span');
      sz.className = 'ib-sector-size';
      sz.textContent = loaded ? copy.loadedTag : ('+' + fmtKb(s.gzipBytes) + ' KB');
      btn.append(lbl, sz);

      btn.addEventListener('click', function () {
        activeSectorFilter = s.id;
        renderSectorStrip();
        if (loader.isLoaded(s.id)) {
          applyFiltersWithFade(true);
        } else {
          loader.loadSector(s.id, true).catch(function () {});
        }
      });
      sectorStripEl.appendChild(btn);
    }
  }

  function populateVendors() {
    if (!vendorSelect) return;
    const prev = vendorSelect.value;
    const vendors = new Set();
    const all = loader.getAllLoadedRecords();
    for (let i = 0; i < all.length; i++) {
      if (all[i].vendor) vendors.add(all[i].vendor);
    }
    const firstOpt = vendorSelect.options[0];
    vendorSelect.textContent = '';
    if (firstOpt) vendorSelect.appendChild(firstOpt);
    Array.from(vendors).sort().forEach(function (v) {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      vendorSelect.appendChild(opt);
    });
    vendorSelect.value = prev;
  }

  function badge(text, cls) {
    const span = document.createElement('span');
    span.className = 'badge ' + cls;
    span.textContent = text;
    return span;
  }

  function renderCard(rec, index) {
    const isNew = rec.kind === 'delta' || rec.kind === 'reference-only';
    const art = document.createElement('article');
    art.className = 'advisory-card ib-card-enter';
    art.style.setProperty('--stagger', String(index));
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
    if (rec.ids && rec.ids.length) badges.appendChild(badge(rec.ids.slice(0, 2).join(', '), 'badge-cve'));
    if (rec.time) badges.appendChild(badge(rec.time, ''));

    const h3 = document.createElement('h3');
    h3.textContent = rec.title || rec.id;

    const pBody = document.createElement('p');
    const summaryText = rec.summary || '';
    pBody.textContent = summaryText.length > 190 ? summaryText.slice(0, 190) + '…' : summaryText;

    const actBox = document.createElement('div');
    actBox.className = 'ib-action-box';
    const strong = document.createElement('strong');
    strong.textContent = copy.action + ': ';
    const actText = rec.action || '';
    actBox.append(strong, document.createTextNode(actText.length > 150 ? actText.slice(0, 150) + '…' : actText));

    const foot = document.createElement('div');
    foot.className = 'ib-card-foot';

    const srcWrap = document.createElement('div');
    srcWrap.className = 'advisory-sources';
    const sources = (rec.sources || []).slice(0, 2);
    for (let i = 0; i < sources.length; i++) {
      const a = document.createElement('a');
      a.href = safeUrl(sources[i].url);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = sources[i].name || 'Source';
      srcWrap.appendChild(a);
    }

    const actions = document.createElement('div');
    actions.className = 'ib-card-actions';
    if (rec.ids && rec.ids.length && navigator.clipboard) {
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'ib-card-action';
      copyBtn.textContent = copy.copyId;
      copyBtn.addEventListener('click', function () {
        navigator.clipboard.writeText(rec.ids[0]).then(function () {
          copyBtn.textContent = copy.copied;
          setTimeout(function () { copyBtn.textContent = copy.copyId; }, 1400);
        }).catch(function () {});
      });
      actions.appendChild(copyBtn);
    }
    if (drawer) {
      const detBtn = document.createElement('button');
      detBtn.type = 'button';
      detBtn.className = 'ib-card-action';
      detBtn.textContent = copy.details;
      detBtn.addEventListener('click', function () { drawer.open(rec); });
      actions.appendChild(detBtn);
    }

    foot.append(srcWrap, actions);
    art.append(badges, h3, pBody, actBox, foot);
    return art;
  }

  function computeFiltered() {
    const all = loader.getAllLoadedRecords();
    const q = (qInput ? qInput.value : '').trim().toLowerCase();
    const scope = scopeSelect ? scopeSelect.value : '';
    const status = statusSelect ? statusSelect.value : '';
    const patch = patchSelect ? patchSelect.value : '';
    const vendor = vendorSelect ? vendorSelect.value : '';

    const matched = all.filter(function (r) {
      if (activeSectorFilter && r._sectorId !== activeSectorFilter) return false;
      const isNew = r.kind === 'delta' || r.kind === 'reference-only';
      if (scope === 'new' && !isNew) return false;
      if (scope === 'historical' && isNew) return false;
      if (status === 'kev' && !r.kev) return false;
      if (status === 'malware' && !r.malware) return false;
      if (status === 'confirmed' && r.certainty !== 'confirmed-publication') return false;
      if (patch && r.patch !== patch) return false;
      if (vendor && r.vendor !== vendor) return false;
      if (q) {
        const hay = ((r.title || '') + ' ' + (r.summary || '') + ' ' + (r.action || '') + ' ' + (r.ids || []).join(' ') + ' ' + (r.vendor || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    matched.sort(function (a, b) {
      const da = a.date || '';
      const db = b.date || '';
      if (da !== db) return da > db ? -1 : 1;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
    return matched;
  }

  function loadAllRemaining() {
    const m = loader.getManifest();
    if (!m) return;
    const rem = loader.getRemainingStats();
    const saveData = window.ANDE && window.ANDE.getState().network.saveData;
    if (saveData && !window.confirm(copy.saveDataConfirm.replace('{kb}', fmtKb(rem.gzipBytes)))) return;
    const pending = m.sectors.filter(function (s) { return !loader.isLoaded(s.id); });
    pending.reduce(function (chain, s) {
      return chain.then(function () { return loader.loadSector(s.id, true); });
    }, Promise.resolve()).catch(function () {});
  }

  function renderPage() {
    resultsEl.textContent = '';
    if (pagerEl) pagerEl.textContent = '';
    const m = loader.getManifest();
    const totalSectors = m && m.sectors ? m.sectors.length : 0;
    const rem = loader.getRemainingStats();
    const loadedSectorsCount = Math.max(0, totalSectors - rem.count);
    const isComplete = totalSectors > 0 && rem.count === 0;

    if (!filtered.length) {
      if (countEl) {
        const baseMsg = isComplete
          ? copy.emptyComplete
          : copy.emptyPartial
              .replace('{loaded}', String(loadedSectorsCount))
              .replace('{totalSectors}', String(totalSectors))
              .replace('{rem}', String(rem.count))
              .replace('{remKb}', fmtKb(rem.gzipBytes));
        countEl.textContent = lastTransferNotice ? (lastTransferNotice + ' ' + baseMsg) : baseMsg;
      }
      if (!isComplete && rem.count > 0) {
        const expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.className = 'ande-btn';
        expandBtn.textContent = copy.searchRemaining
          .replace('{rem}', String(rem.count))
          .replace('{remKb}', fmtKb(rem.gzipBytes));
        expandBtn.addEventListener('click', loadAllRemaining);
        resultsEl.appendChild(expandBtn);
      }
      return;
    }
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > totalPages) page = totalPages;
    const start = (page - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);
    if (countEl) {
      const tpl = isComplete ? copy.showingComplete : copy.showingPartial;
      const msg = tpl
        .replace('{loaded}', String(loadedSectorsCount))
        .replace(/\{totalSectors\}/g, String(totalSectors))
        .replace('{rem}', String(rem.count))
        .replace('{remKb}', fmtKb(rem.gzipBytes))
        .replace('{start}', String(start + 1))
        .replace('{end}', String(start + slice.length))
        .replace('{total}', String(filtered.length));
      countEl.textContent = lastTransferNotice ? (lastTransferNotice + ' · ' + msg) : msg;
    }
    const frag = document.createDocumentFragment();
    for (let i = 0; i < slice.length; i++) frag.appendChild(renderCard(slice[i], i));
    resultsEl.appendChild(frag);

    if (pagerEl && totalPages > 1) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ande-btn';
      prevBtn.textContent = copy.prev;
      prevBtn.disabled = page <= 1;
      prevBtn.addEventListener('click', function () { page -= 1; applyFadeOnly(); });

      const info = document.createElement('span');
      info.textContent = page + ' / ' + totalPages;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ande-btn';
      nextBtn.textContent = copy.next;
      nextBtn.disabled = page >= totalPages;
      nextBtn.addEventListener('click', function () { page += 1; applyFadeOnly(); });

      pagerEl.append(prevBtn, info, nextBtn);
    }
  }

  function applyFadeOnly() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { renderPage(); return; }
    resultsEl.classList.add('is-leaving');
    setTimeout(function () {
      renderPage();
      resultsEl.classList.remove('is-leaving');
    }, 110);
  }

  function applyFiltersWithFade(resetPage) {
    if (resetPage) page = 1;
    filtered = computeFiltered();
    applyFadeOnly();
  }

  function pinpointCve(query) {
    const seq = ++searchSeq;
    if (loaderTextEl) loaderTextEl.textContent = copy.loadingIdMap;
    if (loaderBannerEl) loaderBannerEl.hidden = false;
    const lookup = typeof loader.findSectorsForQuery === 'function'
      ? loader.findSectorsForQuery(query)
      : loader.findSectorForQuery(query).then(function (sid) { return sid ? [sid] : []; });
    lookup.then(function (sectorIds) {
      if (seq !== searchSeq) return;
      if (!sectorIds || !sectorIds.length) {
        if (loaderBannerEl) loaderBannerEl.hidden = true;
        return;
      }
      activeSectorFilter = '';
      if (qInput) qInput.value = query;
      return sectorIds.reduce(function (chain, sid) {
        return chain.then(function () {
          if (seq !== searchSeq) return;
          return loader.loadSector(sid, true);
        });
      }, Promise.resolve());
    }).catch(function () {
      if (seq === searchSeq && loaderBannerEl) loaderBannerEl.hidden = true;
    });
  }

  // Command palette (Cmd+K / /)
  const palette = window.IB_COMMAND_PALETTE ? window.IB_COMMAND_PALETTE.createCommandPalette({
    isEn,
    getSectors: function () { const m = loader.getManifest(); return m ? m.sectors : []; },
    onSelectSector: function (sid) {
      activeSectorFilter = sid;
      renderSectorStrip();
      loader.loadSector(sid, true).then(function () { applyFiltersWithFade(true); }).catch(function () {});
    },
    onSearchCve: pinpointCve
  }) : null;

  if (cmdTriggerBtn && palette) {
    cmdTriggerBtn.addEventListener('click', function () { palette.open(); });
  }

  if (loadAllBtn) {
    loadAllBtn.addEventListener('click', loadAllRemaining);
  }

  let searchTimer = 0;
  if (qInput) {
    qInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchSeq += 1;
      applyFiltersWithFade(true);
      const val = qInput.value.trim();
      if (/(?:CVE-\d{4}-\d+|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})/i.test(val)) {
        searchTimer = setTimeout(function () { pinpointCve(val); }, 260);
      }
    });
  }
  [scopeSelect, statusSelect, patchSelect, vendorSelect].forEach(function (el) {
    if (el) el.addEventListener('change', function () { applyFiltersWithFade(true); });
  });

  function safeDecodeHash(raw) {
    try { return decodeURIComponent(String(raw || '').replace(/^#/, '')); } catch (_) { return ''; }
  }

  // Boot: load tiny manifest (~800 B), then load ONLY latest week sector (~2.2 KB) unless ULTRA_LITE/Save-Data
  loader.loadManifest().then(function (m) {
    renderSectorStrip();
    updatePacketMeter();
    const profile = window.ANDE ? window.ANDE.getProfile() : 'STANDARD';
    const saveData = window.ANDE && window.ANDE.getState().network.saveData;
    const hashId = safeDecodeHash(location.hash);
    if (hashId) {
      const lookup = typeof loader.findSectorsForQuery === 'function'
        ? loader.findSectorsForQuery(hashId)
        : loader.findSectorForQuery(hashId).then(function (sid) { return sid ? [sid] : []; });
      lookup.then(function (sids) {
        if (sids && sids.length) {
          return loader.loadSector(sids[0], true).then(function () {
            const rec = loader.getRecordById(hashId);
            if (rec && drawer) drawer.open(rec);
          });
        }
      }).catch(function () {});
      return;
    }
    if (profile === 'ULTRA_LITE' || saveData) {
      if (countEl) countEl.textContent = copy.blocked;
      return;
    }
    const first = m.sectors && m.sectors[0];
    if (first) {
      loader.loadSector(first.id, false).catch(function () {});
    }
  }).catch(function () {});
})();
