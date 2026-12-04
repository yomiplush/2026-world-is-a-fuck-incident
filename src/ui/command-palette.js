/**
 * @fileoverview Keyboard-first Command Palette (/ or Cmd+K / Ctrl+K).
 * Lets users jump to any CVE, load any sector, switch to Ultra-Lite, or launch 3D Briefing.
 */
(function (root) {
  'use strict';

  function createCommandPalette(opts) {
    const isEn = !!opts.isEn;
    const onSelectSector = opts.onSelectSector || function () {};
    const onSearchCve = opts.onSearchCve || function () {};
    const getSectors = opts.getSectors || function () { return []; };

    const labels = isEn ? {
      placeholder: 'Type a CVE, sector, or command… (Esc to close)',
      ultraLite: 'Switch to Ultra-Lite (zero-JS, <5 KB)',
      launch3d: 'Launch 3D Motion Briefing (optional)',
      plainText: 'Open Plain Text Briefing (/text/latest.en.txt)',
      switchLang: 'Switch language to 日本語',
      lookupCve: 'Pinpoint lookup in sectors: ',
      sectorPrefix: 'Load / view sector: '
    } : {
      placeholder: 'CVE番号・セクター・コマンドを入力… (Escで閉じる)',
      ultraLite: '超軽量版 (Ultra-Lite / ゼロJS) へ切替',
      launch3d: '3D モーションブリーフィングを起動（任意・音声OFF）',
      plainText: 'プレーンテキスト版を開く (/text/latest.txt)',
      switchLang: 'English 版へ切り替え',
      lookupCve: 'セクター逆引き検索: ',
      sectorPrefix: 'セクターを表示 / 読込: '
    };

    const backdrop = document.createElement('div');
    backdrop.className = 'ib-cmd-backdrop';
    backdrop.id = 'ib-cmd-backdrop';
    backdrop.hidden = true;

    const modal = document.createElement('div');
    modal.className = 'ib-cmd-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Command palette');

    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'ib-cmd-input';
    input.placeholder = labels.placeholder;

    const list = document.createElement('ul');
    list.className = 'ib-cmd-list';

    modal.append(input, list);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    let lastFocus = null;
    const FOCUSABLE = 'input:not([disabled]),button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';

    function setBackgroundIsolated(isolated) {
      const shell = document.querySelector('.ib-shell') || document.querySelector('main');
      if (!shell) return;
      if (isolated) {
        shell.setAttribute('aria-hidden', 'true');
        if ('inert' in shell) shell.inert = true;
      } else {
        shell.removeAttribute('aria-hidden');
        if ('inert' in shell) shell.inert = false;
      }
    }

    function close() {
      if (backdrop.hidden) return;
      backdrop.hidden = true;
      setBackgroundIsolated(false);
      if (lastFocus && lastFocus.isConnected && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
      lastFocus = null;
    }

    function buildItems(query) {
      const q = (query || '').trim();
      const qLow = q.toLowerCase();
      const items = [];

      if (/(?:CVE-\d{4}-\d+|GHSA-[a-z0-9-]+)/i.test(q)) {
        items.push({
          label: labels.lookupCve + q.toUpperCase(),
          hint: 'CVE / GHSA',
          run: function () { close(); onSearchCve(q.toUpperCase()); }
        });
      }

      const sectors = getSectors();
      for (let i = 0; i < sectors.length; i++) {
        const s = sectors[i];
        const text = (s.id + ' ' + s.label).toLowerCase();
        if (!qLow || text.indexOf(qLow) !== -1) {
          items.push({
            label: labels.sectorPrefix + s.label,
            hint: s.count + ' · ' + (s.gzipBytes / 1024).toFixed(1) + ' KB',
            run: function () { close(); onSelectSector(s.id); }
          });
        }
      }

      const navActions = [
        { label: labels.ultraLite, hint: '/ultra-lite/', run: function () { location.assign(isEn ? '/ultra-lite/en/' : '/ultra-lite/'); } },
        { label: labels.launch3d, hint: '3D', run: function () { location.assign('/?mode=full&lang=' + (isEn ? 'en' : 'ja')); } },
        { label: labels.plainText, hint: '.txt', run: function () { location.assign(isEn ? '/text/latest.en.txt' : '/text/latest.txt'); } },
        { label: labels.switchLang, hint: isEn ? 'JA' : 'EN', run: function () { location.assign(isEn ? '/search' : '/search.en'); } }
      ];
      for (let i = 0; i < navActions.length; i++) {
        if (!qLow || navActions[i].label.toLowerCase().indexOf(qLow) !== -1) {
          items.push(navActions[i]);
        }
      }
      return items.slice(0, 10);
    }

    function render(query) {
      list.textContent = '';
      const items = buildItems(query);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ib-cmd-item';
        const spanLabel = document.createElement('span');
        spanLabel.textContent = item.label;
        const spanHint = document.createElement('span');
        spanHint.className = 'ib-cmd-hint';
        spanHint.textContent = item.hint;
        btn.append(spanLabel, spanHint);
        btn.addEventListener('click', item.run);
        li.appendChild(btn);
        list.appendChild(li);
      }
    }

    function open() {
      lastFocus = document.activeElement;
      input.value = '';
      render('');
      backdrop.hidden = false;
      setBackgroundIsolated(true);
      input.focus();
    }

    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') {
        const first = list.querySelector('button');
        if (first) { ev.preventDefault(); first.click(); }
      } else if (ev.key === 'ArrowDown') {
        const first = list.querySelector('button');
        if (first) { ev.preventDefault(); first.focus(); }
      }
    });
    list.addEventListener('keydown', function (ev) {
      const buttons = Array.from(list.querySelectorAll('button'));
      const idx = buttons.indexOf(document.activeElement);
      if (idx === -1) return;
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        buttons[(idx + 1) % buttons.length].focus();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (idx === 0) input.focus();
        else buttons[idx - 1].focus();
      }
    });
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) close(); });

    document.addEventListener('keydown', function (ev) {
      if (!backdrop.hidden && ev.key === 'Tab') {
        const nodes = modal.querySelectorAll(FOCUSABLE);
        if (nodes.length) {
          const first = nodes[0];
          const last = nodes[nodes.length - 1];
          if (ev.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
            ev.preventDefault();
            last.focus();
            return;
          }
          if (!ev.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
            ev.preventDefault();
            first.focus();
            return;
          }
        }
      }
      if (ev.key === 'Escape' && !backdrop.hidden) {
        ev.preventDefault();
        close();
        return;
      }
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (backdrop.hidden) open(); else close();
        return;
      }
      if (ev.key === '/' && backdrop.hidden && !ev.target.closest('input,textarea,select,[contenteditable]')) {
        ev.preventDefault();
        open();
      }
    });

    return { open, close };
  }

  root.IB_COMMAND_PALETTE = Object.freeze({ createCommandPalette });
})(typeof window !== 'undefined' ? window : globalThis);
