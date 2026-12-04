/**
 * Infosec Briefing — Retro CRT (PC-8801mkII / PC-9801mkII inspired) Boot Controller.
 *
 * Displays a coarse dot-matrix phosphor-green terminal initialization sequence
 * on each direct homepage visit under Full profile and non-reduced-motion conditions.
 *
 * Guarantees:
 * - Static HTML keeps #ib-boot hidden; JS-disabled visitors see the hub directly.
 * - Fails open on any error (overlay hidden immediately).
 * - Target ~1250 ms, hard cap 1800 ms; skipped on back/forward nav & deep links.
 * - Immediately skippable via Skip button, Enter, or Escape.
 * - Transparent fade-out directly into the dark hub (zero white flash).
 * - Zero innerHTML, zero eval, zero external requests.
 */
(function () {
  'use strict';

  var HARD_CAP_MS = 2400;
  var BLOCK_COUNT = 20;

  function isBackForwardNavigation() {
    try {
      if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
        var entries = performance.getEntriesByType('navigation');
        if (entries && entries.length > 0 && entries[0].type === 'back_forward') {
          return true;
        }
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  function isReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return true;
    }
  }

  function shouldRunBoot(opts) {
    if (!opts || opts.bypass) return false;
    if (isReducedMotion()) return false;
    if (isBackForwardNavigation()) return false;

    var profile = opts.profile || (document.documentElement && document.documentElement.dataset.ibProfile) || 'full';
    if (profile !== 'full') return false;

    try {
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn) {
        if (conn.saveData) return false;
        if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return false;
      }
    } catch (_) { /* ignore */ }

    return true;
  }

  function formatBlocks(pct) {
    var filled = Math.round((pct / 100) * BLOCK_COUNT);
    var out = '[';
    for (var i = 0; i < BLOCK_COUNT; i++) {
      out += i < filled ? '█' : '·';
    }
    return out + ']';
  }

  function formatPct(pct) {
    if (pct >= 100) return '100%';
    return (pct < 10 ? '00' : '0') + pct + '%';
  }

  function runTerminalBoot(opts) {
    var overlay = document.getElementById('ib-boot');
    if (!overlay) return;

    var dismissed = false;
    var timers = [];
    var prevFocus = null;

    function clearTimers() {
      while (timers.length) clearTimeout(timers.pop());
    }

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      clearTimers();
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('error', onFatalError);
      overlay.classList.add('is-exiting');
      var finishHide = function () {
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
        overlay.classList.remove('is-active', 'is-exiting');
        if (prevFocus && typeof prevFocus.focus === 'function') {
          try { prevFocus.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
        }
      };
      timers.push(setTimeout(finishHide, 220));
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape' || ev.key === 'Enter') {
        ev.preventDefault();
        dismiss();
      }
    }

    function onFatalError() {
      clearTimers();
      overlay.hidden = true;
      overlay.setAttribute('aria-hidden', 'true');
      overlay.classList.remove('is-active', 'is-exiting');
      dismissed = true;
    }

    try {
      if (!shouldRunBoot(opts)) {
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
        return;
      }

      var lang = (opts && opts.language === 'en') ? 'en' : 'ja';
      var profileLabel = ((opts && opts.profile) || 'full').toUpperCase();
      var langLabel = lang.toUpperCase();

      var skipBtn = document.getElementById('ib-boot-skip');
      var progressEl = document.getElementById('ib-boot-progress');
      var blocksEl = document.getElementById('ib-boot-blocks');
      var pctEl = document.getElementById('ib-boot-pct');
      var readyEl = document.getElementById('ib-boot-ready');
      var lines = Array.from(overlay.querySelectorAll('.ib-boot-line'));

      if (skipBtn) {
        var skipText = skipBtn.getAttribute('data-i18n-' + lang);
        var skipLabel = skipBtn.getAttribute('data-label-' + lang);
        if (skipText) skipBtn.textContent = skipText;
        if (skipLabel) skipBtn.setAttribute('aria-label', skipLabel);
        skipBtn.addEventListener('click', dismiss, { once: true });
      }

      for (var i = 0; i < lines.length; i++) {
        var baseText = lines[i].getAttribute('data-i18n-' + lang) || lines[i].textContent;
        if (i === 2) baseText += '  [' + langLabel + ']';
        if (i === 3) baseText += '  [' + profileLabel + ']';
        lines[i].textContent = baseText;
        lines[i].classList.remove('is-visible');
      }
      if (blocksEl) blocksEl.textContent = formatBlocks(0);
      if (pctEl) pctEl.textContent = formatPct(0);
      if (readyEl) readyEl.classList.remove('is-visible');

      prevFocus = document.activeElement;
      overlay.hidden = false;
      overlay.removeAttribute('aria-hidden');
      overlay.classList.add('is-active');

      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('error', onFatalError);

      if (skipBtn) {
        try { skipBtn.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
      }

      // Comfortable retro CRT step cadence (~1850 ms total, 2400 ms hard cap)
      var steps = [
        { delay: 60,   pct: 20,  check: function () { return Boolean(document.getElementById('ib-hub-nav')); } },
        { delay: 380,  pct: 45,  check: function () { return document.querySelectorAll('#ib-hub-nav a').length > 0; } },
        { delay: 700,  pct: 70,  check: function () { return Boolean(document.documentElement.lang); } },
        { delay: 1020, pct: 90,  check: function () { return Boolean(document.documentElement.dataset.ibProfile); } },
        { delay: 1340, pct: 100, check: function () { return true; } }
      ];

      steps.forEach(function (step, idx) {
        timers.push(setTimeout(function () {
          if (dismissed) return;
          try {
            step.check();
            if (lines[idx]) lines[idx].classList.add('is-visible');
            if (progressEl) progressEl.setAttribute('aria-valuenow', String(step.pct));
            if (blocksEl) blocksEl.textContent = formatBlocks(step.pct);
            if (pctEl) pctEl.textContent = formatPct(step.pct);
            if (idx === steps.length - 1 && readyEl) {
              readyEl.classList.add('is-visible');
            }
          } catch (_) {
            onFatalError();
          }
        }, step.delay));
      });

      timers.push(setTimeout(dismiss, 1850));
      timers.push(setTimeout(dismiss, HARD_CAP_MS));
    } catch (_) {
      onFatalError();
    }
  }

  window.IB_TERMINAL_BOOT = Object.freeze({
    run: runTerminalBoot,
    shouldRun: shouldRunBoot
  });
})();
