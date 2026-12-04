/**
 * @fileoverview Accessible Slide-Over Evidence & Advisory Detail Drawer.
 * Zero innerHTML on untrusted data; preserves scroll position; syncs URL #id; Esc restores focus.
 */
(function (root) {
  'use strict';

  function safeUrl(url) {
    const s = String(url || '').trim();
    if (!s || /[\x00-\x1f\x7f\\]/.test(s)) return '#';
    if (s.startsWith('https://') || s.startsWith('http://')) return s;
    if (s.startsWith('/') && !s.startsWith('//')) return s;
    return '#';
  }

  function createDrawer(isEn) {
    const labels = isEn ? {
      close: 'Close',
      summary: 'Overview & Evidence',
      action: 'Action / Mitigation',
      versions: 'Affected & Fixed Versions',
      sources: 'Primary Sources',
      permalink: 'Open in full database',
      noFix: 'No fixed version listed',
      copyId: 'Copy ID',
      copied: 'Copied ✓'
    } : {
      close: '閉じる',
      summary: '概要・確認された事実',
      action: '確認すること・対策',
      versions: '対象バージョン・修正版',
      sources: '一次資料リンク',
      permalink: '全件データベースで開く',
      noFix: '修正版の記載なし',
      copyId: 'IDをコピー',
      copied: 'コピー済み ✓'
    };

    const backdrop = document.createElement('div');
    backdrop.className = 'ib-backdrop';
    backdrop.id = 'ib-detail-backdrop';
    backdrop.hidden = true;

    const panel = document.createElement('aside');
    panel.className = 'ib-drawer';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'ib-drawer-title');

    backdrop.appendChild(panel);
    document.body.appendChild(backdrop);

    let lastFocus = null;
    const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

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

    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) close();
    });
    document.addEventListener('keydown', function (ev) {
      if (backdrop.hidden) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
        return;
      }
      if (ev.key === 'Tab') {
        const nodes = panel.querySelectorAll(FOCUSABLE);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (ev.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
          ev.preventDefault();
          first.focus();
        }
      }
    });

    function open(rec) {
      if (!rec) return;
      lastFocus = document.activeElement;
      panel.textContent = '';

      const head = document.createElement('div');
      head.className = 'ib-drawer-head';

      const titleWrap = document.createElement('div');
      const badges = document.createElement('div');
      badges.className = 'badge-row';
      if (rec.kev) {
        const b = document.createElement('span');
        b.className = 'badge badge-kev';
        b.textContent = '[CISA KEV' + (rec.kevDue ? ' ' + rec.kevDue : '') + ']';
        badges.appendChild(b);
      }
      if (rec.time) {
        const t = document.createElement('span');
        t.className = 'badge';
        t.textContent = rec.time;
        badges.appendChild(t);
      }
      if (rec.ids && rec.ids.length) {
        const c = document.createElement('span');
        c.className = 'badge badge-cve';
        c.textContent = rec.ids.slice(0, 4).join(', ');
        badges.appendChild(c);
      }

      const h2 = document.createElement('h2');
      h2.id = 'ib-drawer-title';
      h2.textContent = rec.title || rec.id;
      titleWrap.append(badges, h2);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'ande-btn';
      closeBtn.textContent = labels.close;
      closeBtn.addEventListener('click', close);

      head.append(titleWrap, closeBtn);
      panel.appendChild(head);

      // Summary
      const secSum = document.createElement('section');
      secSum.className = 'ib-drawer-section';
      const hSum = document.createElement('h3');
      hSum.textContent = labels.summary;
      const pSum = document.createElement('p');
      pSum.textContent = rec.summary || '';
      secSum.append(hSum, pSum);
      panel.appendChild(secSum);

      // Action
      if (rec.action) {
        const secAct = document.createElement('section');
        secAct.className = 'ib-drawer-section';
        const hAct = document.createElement('h3');
        hAct.textContent = labels.action;
        const box = document.createElement('div');
        box.className = 'ib-action-box';
        box.textContent = rec.action;
        secAct.append(hAct, box);
        panel.appendChild(secAct);
      }

      // Advisories / versions
      if (rec.advisories && rec.advisories.length) {
        const secVer = document.createElement('section');
        secVer.className = 'ib-drawer-section';
        const hVer = document.createElement('h3');
        hVer.textContent = labels.versions;
        const ul = document.createElement('ul');
        ul.className = 'ib-drawer-list';
        for (let i = 0; i < rec.advisories.length; i++) {
          const adv = rec.advisories[i];
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = safeUrl(adv.url);
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = adv.id || 'Advisory';
          li.appendChild(a);
          if (adv.pkgs && adv.pkgs.length) {
            const detail = adv.pkgs.map(function (p) {
              return p.name + ' (' + (p.vuln || '?') + ' -> ' + (p.fix || labels.noFix) + ')';
            }).join('; ');
            li.appendChild(document.createTextNode(': ' + detail));
          }
          ul.appendChild(li);
        }
        secVer.append(hVer, ul);
        panel.appendChild(secVer);
      }

      // Primary sources
      const secSrc = document.createElement('section');
      secSrc.className = 'ib-drawer-section';
      const hSrc = document.createElement('h3');
      hSrc.textContent = labels.sources;
      const ulSrc = document.createElement('ul');
      ulSrc.className = 'ib-drawer-list';
      const sources = rec.sources || [];
      for (let i = 0; i < sources.length; i++) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = safeUrl(sources[i].url);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = (sources[i].name || sources[i].url) + ' ↗';
        li.appendChild(a);
        ulSrc.appendChild(li);
      }
      const permLi = document.createElement('li');
      const permA = document.createElement('a');
      permA.href = (isEn ? '/database.en#' : '/database#') + encodeURIComponent(rec.id);
      permA.textContent = labels.permalink + ' →';
      permLi.appendChild(permA);
      ulSrc.appendChild(permLi);
      secSrc.append(hSrc, ulSrc);
      panel.appendChild(secSrc);

      // Copy ID button
      if (rec.ids && rec.ids.length && navigator.clipboard) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'ande-btn';
        copyBtn.textContent = labels.copyId + ': ' + rec.ids[0];
        copyBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(rec.ids[0]).then(function () {
            copyBtn.textContent = labels.copied;
          }).catch(function () {});
        });
        panel.appendChild(copyBtn);
      }

      if (history.replaceState) {
        try { history.replaceState(null, '', '#' + encodeURIComponent(rec.id)); } catch (_) {}
      }
      backdrop.hidden = false;
      setBackgroundIsolated(true);
      closeBtn.focus();
    }

    return { open, close };
  }

  root.IB_DRAWER = Object.freeze({ createDrawer });
})(typeof window !== 'undefined' ? window : globalThis);
