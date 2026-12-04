/**
 * @fileoverview Universal cross-page and mode-switch fade-out / fade-in transitions.
 * Complements CSS @view-transition for Firefox/Safari, handles bfcache (pageshow),
 * and automatically disables under prefers-reduced-motion or ULTRA_LITE.
 */
(function () {
  'use strict';

  function enabled() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const profile = window.ANDE ? window.ANDE.getProfile() : 'STANDARD';
    if (profile === 'ULTRA_LITE') return false;
    return true;
  }

  function showToast(text) {
    if (!text) return;
    let toast = document.getElementById('ib-mode-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ib-mode-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.style.cssText = 'position:fixed;top:58px;right:16px;z-index:120;padding:7px 12px;border-radius:3px;border:1px solid rgba(90,162,255,.5);background:rgba(11,22,41,.92);color:#edf4fc;font:11px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;opacity:0;transform:translateY(-6px);transition:opacity 180ms ease,transform 180ms ease;pointer-events:none';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-6px)';
    }, 1800);
  }

  function clearLeaving() {
    document.documentElement.classList.remove('ib-page-leaving');
  }

  // Smooth fade-out on same-origin internal link clicks
  document.addEventListener('click', function (ev) {
    if (!enabled() || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;
    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.charAt(0) === '#' || rawHref.indexOf('mailto:') === 0) return;

    let dest;
    try { dest = new URL(link.href, location.href); } catch (_) { return; }
    if (dest.origin !== location.origin) return;
    if (dest.pathname === location.pathname && dest.search === location.search) return;

    ev.preventDefault();
    document.documentElement.classList.add('ib-page-leaving');
    setTimeout(function () { location.assign(dest.href); }, 135);
  });

  window.addEventListener('pageshow', clearLeaving);

  // Subtle mode-switch toast when ANDE profile changes
  if (window.ANDE && typeof window.ANDE.subscribe === 'function') {
    window.ANDE.subscribe(function (ev) {
      if (ev && ev.type === 'profile-change') {
        showToast('DELIVERY PROFILE: ' + ev.profile);
      }
    });
  }

  window.IB_TRANSITION = Object.freeze({ showToast });
})();
