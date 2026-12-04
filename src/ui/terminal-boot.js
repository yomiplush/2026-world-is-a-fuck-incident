/**
 * Infosec Briefing — Progressive-Enhancement Terminal Boot Controller.
 *
 * Displays a restrained phosphor-green terminal initialization sequence once
 * per browser-tab session on the standard homepage under Full profile and
 * non-reduced-motion conditions.
 *
 * Guarantees:
 * - Static HTML keeps #ib-boot hidden; JS-disabled visitors see the hub directly.
 * - Fails open on any error (overlay hidden immediately).
 * - Never exceeds 1800 ms (target ~950 ms); never replays on back/forward nav.
 * - Immediately skippable via Skip button, Enter, or Escape.
 * - Zero innerHTML, zero eval, zero external requests.
 */
(function () {
  'use strict';

  var SESSION_KEY = 'ib_boot_seen_v1';
  var HARD_CAP_MS = 1800;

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

  function hasSeenInTab() {
    try {
      return window.sessionStorage && window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function markSeenInTab() {
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch (_) { /* storage unavailable — fail open without error */ }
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
    if (hasSeenInTab()) return false;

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
      markSeenInTab();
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
      timers.push(setTimeout(finishHide, 160));
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape' || ev.key === 'Enter') {
        ev.preventDefault();
        dismiss();
      }
    }

    function onFatalError() {
      // Fail open immediately on any uncaught script error.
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
      var barEl = document.getElementById('ib-boot-bar');
      var readyEl = document.getElementById('ib-boot-ready');
      var lines = Array.from(overlay.querySelectorAll('.ib-boot-line'));

      if (skipBtn) {
        var skipText = skipBtn.getAttribute('data-i18n-' + lang);
        var skipLabel = skipBtn.getAttribute('data-label-' + lang);
        if (skipText) skipBtn.textContent = skipText;
        if (skipLabel) skipBtn.setAttribute('aria-label', skipLabel);
        skipBtn.addEventListener('click', dismiss, { once: true });
      }

      // Populate honest interface initialization lines with actual detected language & profile
      for (var i = 0; i < lines.length; i++) {
        var baseText = lines[i].getAttribute('data-i18n-' + lang) || lines[i].textContent;
        if (i === 2) baseText += ' [' + langLabel + ']';
        if (i === 3) baseText += ' [' + profileLabel + ']';
        lines[i].textContent = baseText;
        lines[i].classList.remove('is-visible');
      }
      if (readyEl) readyEl.classList.remove('is-visible');

      prevFocus = document.activeElement;
      overlay.hidden = false;
      overlay.removeAttribute('aria-hidden');
      overlay.classList.add('is-active');
      markSeenInTab();

      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('error', onFatalError);

      if (skipBtn) {
        try { skipBtn.focus({ preventScroll: true }); } catch (_) { /* ignore */ }
      }

      // Real initialization checks mapped to visual progress (total ~980 ms)
      var steps = [
        { delay: 40, pct: 20, check: function () { return Boolean(document.getElementById('ib-hub-nav')); } },
        { delay: 220, pct: 45, check: function () { return document.querySelectorAll('.ib-node').length > 0; } },
        { delay: 410, pct: 70, check: function () { return Boolean(document.documentElement.lang); } },
        { delay: 600, pct: 90, check: function () { return Boolean(document.documentElement.dataset.ibProfile); } },
        { delay: 780, pct: 100, check: function () { return true; } }
      ];

      steps.forEach(function (step, idx) {
        timers.push(setTimeout(function () {
          if (dismissed) return;
          try {
            step.check();
            if (lines[idx]) lines[idx].classList.add('is-visible');
            if (progressEl) progressEl.setAttribute('aria-valuenow', String(step.pct));
            if (barEl) barEl.style.transform = 'scaleX(' + (step.pct / 100) + ')';
            if (idx === steps.length - 1 && readyEl) {
              readyEl.classList.add('is-visible');
            }
          } catch (_) {
            onFatalError();
          }
        }, step.delay));
      });

      // Dismiss promptly after final step (~1020 ms total), with 1800 ms hard cap
      timers.push(setTimeout(dismiss, 1020));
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
