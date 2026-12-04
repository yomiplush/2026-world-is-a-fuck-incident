/**
 * @fileoverview Accessible ANDE Delivery Preference UI (Phase 3).
 * Supports AUTO, ULTRA_LITE, LITE, STANDARD, ENHANCED, FULL, Reset,
 * Save-Data conflict confirmation, and privacy-gated persistence.
 */
(function () {
  'use strict';

  const MODES = ['AUTO', 'ULTRA_LITE', 'LITE', 'STANDARD', 'ENHANCED', 'FULL'];

  function mount(container) {
    if (!container || !window.ANDE) return;
    const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
    const labels = isEn ? {
      heading: 'Network Delivery',
      modeLabel: 'Delivery mode',
      reset: 'Reset to Auto',
      active: 'Active profile',
      conflictTitle: 'Data Saver is enabled on your browser',
      conflictBody: 'Switching to this mode may download additional optional assets (~{kb} KB+). Continue?',
      confirm: 'Load anyway',
      cancel: 'Keep current',
      modes: {
        AUTO: 'Auto (Adaptive)',
        ULTRA_LITE: 'Ultra-Lite (<128 Kbps)',
        LITE: 'Lite (128–512 Kbps)',
        STANDARD: 'Standard (0.5–5 Mbps)',
        ENHANCED: 'Enhanced (5–20 Mbps)',
        FULL: 'Full (3D / >20 Mbps)'
      }
    } : {
      heading: '通信環境・配信モード',
      modeLabel: '配信モード',
      reset: '自動に戻す',
      active: '現在のプロファイル',
      conflictTitle: 'データ節約（Save-Data）が有効です',
      conflictBody: 'このモードに切り替えると追加の任意アセット（約 {kb} KB 以上）をダウンロードする場合があります。続行しますか？',
      confirm: '続行する',
      cancel: 'キャンセル',
      modes: {
        AUTO: '自動 (AUTO)',
        ULTRA_LITE: '超軽量 (ULTRA_LITE)',
        LITE: '軽量 (LITE)',
        STANDARD: '標準 (STANDARD)',
        ENHANCED: '拡張 (ENHANCED)',
        FULL: 'フル / 3D (FULL)'
      }
    };

    container.textContent = '';
    const bar = document.createElement('section');
    bar.className = 'ande-bar';
    bar.setAttribute('aria-label', labels.heading);

    const row = document.createElement('div');
    row.className = 'ande-row';

    const labelEl = document.createElement('label');
    labelEl.className = 'ande-label';
    labelEl.setAttribute('for', 'ande-mode-select');
    labelEl.textContent = labels.modeLabel + ': ';

    const select = document.createElement('select');
    select.id = 'ande-mode-select';
    select.className = 'ande-select';
    for (let i = 0; i < MODES.length; i++) {
      const m = MODES[i];
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = labels.modes[m];
      select.appendChild(opt);
    }

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.id = 'ande-reset';
    resetBtn.className = 'ande-btn';
    resetBtn.textContent = labels.reset;

    const status = document.createElement('span');
    status.id = 'ande-status';
    status.className = 'ande-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    const warning = document.createElement('div');
    warning.id = 'ande-conflict';
    warning.className = 'ande-conflict';
    warning.hidden = true;
    warning.setAttribute('role', 'alert');

    row.append(labelEl, select, resetBtn, status);
    bar.append(row, warning);
    container.appendChild(bar);

    let pendingMode = null;

    function renderStatus() {
      const mode = window.ANDE.getMode();
      const profile = window.ANDE.getProfile();
      select.value = mode;
      status.textContent = labels.active + ': ' + profile + (mode === 'AUTO' ? ' (AUTO)' : ' (MANUAL)');
      resetBtn.hidden = (mode === 'AUTO');
    }

    function applyMode(nextMode) {
      warning.hidden = true;
      warning.textContent = '';
      pendingMode = null;
      window.ANDE.setMode(nextMode);
      renderStatus();
      // Navigate to static ultra-lite or lite if user explicitly chooses them on heavy pages
      if (nextMode === 'ULTRA_LITE' && location.pathname.indexOf('/ultra-lite') !== 0) {
        location.assign(isEn ? '/ultra-lite/en/' : '/ultra-lite/');
      } else if (nextMode === 'LITE' && location.pathname.indexOf('/lite') !== 0) {
        location.assign(isEn ? '/lite/en/' : '/lite/');
      }
    }

    function showConflict(nextMode, estimatedKb) {
      pendingMode = nextMode;
      warning.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = labels.conflictTitle + ' — ';
      const msg = document.createElement('span');
      msg.textContent = labels.conflictBody.replace('{kb}', String(estimatedKb));
      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'ande-btn ande-btn-confirm';
      confirmBtn.textContent = labels.confirm;
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'ande-btn';
      cancelBtn.textContent = labels.cancel;

      confirmBtn.addEventListener('click', function () {
        if (pendingMode) applyMode(pendingMode);
      });
      cancelBtn.addEventListener('click', function () {
        warning.hidden = true;
        warning.textContent = '';
        pendingMode = null;
        renderStatus();
      });

      warning.append(strong, msg, ' ', confirmBtn, ' ', cancelBtn);
      warning.hidden = false;
      cancelBtn.focus();
    }

    select.addEventListener('change', function () {
      const nextMode = select.value;
      const conflict = window.ANDE.checkSaveDataConflict(nextMode);
      if (conflict && conflict.conflict) {
        showConflict(nextMode, conflict.estimatedAdditionalKb);
        return;
      }
      applyMode(nextMode);
    });

    resetBtn.addEventListener('click', function () {
      warning.hidden = true;
      warning.textContent = '';
      window.ANDE.resetMode();
      renderStatus();
    });

    window.ANDE.subscribe(renderStatus);
    renderStatus();
  }

  function init() {
    const targets = document.querySelectorAll('[data-ande-controls]');
    for (let i = 0; i < targets.length; i++) {
      mount(targets[i]);
    }
  }

  window.ANDE_UI = Object.freeze({ mount, init });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
