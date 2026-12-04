/**
 * @fileoverview Deep 「蒼（Ao）」PS3 XMB-inspired silky wave background layer.
 * Monochromatic cobalt / indigo / cerulean silk ribbons with zero garish neon.
 * Respects prefers-reduced-motion, hidden tabs, low-end devices, and ANDE profiles.
 */
(function () {
  'use strict';

  function initWave() {
    const canvas = document.getElementById('wave-bg');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const query = new URLSearchParams(location.search);
    const still = query.get('still') === '1';
    const subtle = canvas.dataset.waveIntensity === 'subtle';
    const motionMQ = window.PLATFORM
      ? window.PLATFORM.media('(prefers-reduced-motion: reduce)')
      : (window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false });
    let reduced = motionMQ.matches || still;

    const hints = navigator || {};
    // Keep device CPU/RAM capability strictly separate from network bandwidth
    const light = !!((hints.hardwareConcurrency && hints.hardwareConcurrency <= 2) ||
      (hints.deviceMemory && hints.deviceMemory <= 2));

    const targetFps = light ? 18 : 30;
    const frameInterval = 1000 / targetFps;
    const gain = subtle ? 0.52 : 1.0;

    // 4 monochromatic Deep Ao / Cobalt / Indigo silk ribbons
    const ribbons = [
      { yFrac: 0.52, amp: 52, freq: 0.0017, speed: 0.28, phase: 0.0, thick: 96, a: [24, 88, 196, 0.24 * gain], b: [20, 62, 148, 0.02 * gain], edge: [110, 178, 255, 0.30 * gain] },
      { yFrac: 0.57, amp: 44, freq: 0.0022, speed: -0.22, phase: 1.5, thick: 76, a: [52, 132, 238, 0.20 * gain], b: [18, 52, 124, 0.01 * gain], edge: [145, 202, 255, 0.36 * gain] },
      { yFrac: 0.62, amp: 60, freq: 0.0014, speed: 0.18, phase: 2.9, thick: 112, a: [20, 56, 142, 0.26 * gain], b: [10, 26, 72, 0.01 * gain], edge: [96, 152, 240, 0.24 * gain] },
      { yFrac: 0.48, amp: 34, freq: 0.0026, speed: 0.34, phase: 4.3, thick: 52, a: [76, 154, 248, 0.13 * gain], b: [22, 64, 140, 0.00], edge: [165, 212, 255, 0.26 * gain] }
    ];

    const motes = [];
    const moteCount = subtle ? 8 : (light ? 8 : 16);
    for (let i = 0; i < moteCount; i++) {
      motes.push({
        x: (i * 0.6180339) % 1,
        y: 0.30 + ((i * 0.381966) % 0.44),
        r: 0.7 + (i % 3) * 0.55,
        speed: 0.006 + (i % 5) * 0.003,
        alpha: (0.09 + (i % 4) * 0.05) * gain
      });
    }

    function rgba(arr) {
      return 'rgba(' + arr[0] + ',' + arr[1] + ',' + arr[2] + ',' + arr[3].toFixed(3) + ')';
    }

    let w = 1, h = 1;
    let cachedBg = null, cachedGlow = null;
    let scrollOffset = 0;
    let rafId = 0, timerId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    window.addEventListener('scroll', function () {
      scrollOffset = (window.scrollY || 0) * 0.0009;
    }, { passive: true });

    function rebuildStaticGradients() {
      cachedBg = ctx.createLinearGradient(0, 0, 0, h);
      cachedBg.addColorStop(0, '#060d1a');
      cachedBg.addColorStop(0.50, '#0a1830');
      cachedBg.addColorStop(1, '#060d1a');
      cachedGlow = ctx.createRadialGradient(w * 0.64, h * 0.50, 12, w * 0.64, h * 0.50, Math.max(w, h) * 0.58);
      cachedGlow.addColorStop(0, 'rgba(34, 96, 204, ' + (0.16 * gain).toFixed(3) + ')');
      cachedGlow.addColorStop(0.55, 'rgba(18, 48, 114, ' + (0.07 * gain).toFixed(3) + ')');
      cachedGlow.addColorStop(1, 'rgba(6, 13, 26, 0)');
    }

    function resize() {
      const scale = light ? 0.55 : 0.75;
      w = Math.max(320, Math.floor(window.innerWidth * scale));
      h = Math.max(240, Math.floor(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      rebuildStaticGradients();
      draw((performance.now() - startTime) * 0.001);
    }

    function waveY(r, x, t) {
      const nx = x / w;
      const base = h * r.yFrac;
      const w1 = Math.sin(x * r.freq + t * r.speed + r.phase + scrollOffset) * r.amp;
      const w2 = Math.cos(x * r.freq * 0.55 - t * r.speed * 0.68 + r.phase * 1.3 - scrollOffset * 0.6) * (r.amp * 0.52);
      const env = 0.64 + 0.36 * Math.sin(nx * Math.PI);
      return base + (w1 + w2) * env;
    }

    function draw(t) {
      if (!cachedBg || !cachedGlow) rebuildStaticGradients();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = cachedBg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = cachedGlow;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';
      const step = light ? 28 : 18;
      for (let i = 0; i < ribbons.length; i++) {
        const r = ribbons[i];
        const grad = ctx.createLinearGradient(0, h * r.yFrac - r.thick, 0, h * r.yFrac + r.thick * 1.4);
        grad.addColorStop(0, rgba(r.a));
        grad.addColorStop(1, rgba(r.b));

        ctx.beginPath();
        ctx.moveTo(0, waveY(r, 0, t));
        for (let x = step; x <= w + step; x += step) {
          ctx.lineTo(x, waveY(r, x, t));
        }
        for (let x = w + step; x >= 0; x -= step) {
          const fold = r.thick * (0.55 + 0.45 * Math.sin(x * 0.0024 - t * 0.22 + r.phase));
          ctx.lineTo(x, waveY(r, x, t) + fold);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, waveY(r, 0, t));
        for (let x = step; x <= w + step; x += step) {
          ctx.lineTo(x, waveY(r, x, t));
        }
        ctx.strokeStyle = rgba(r.edge);
        ctx.lineWidth = light ? 1.0 : 1.25;
        ctx.stroke();
      }

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const px = ((m.x + t * m.speed) % 1.08 - 0.04) * w;
        const py = m.y * h + Math.sin(t * 0.7 + i) * 8;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(170, 210, 255, ' + m.alpha.toFixed(3) + ')';
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (timerId) { clearTimeout(timerId); timerId = 0; }
    }

    function shouldAnimate() {
      if (reduced || document.hidden) return false;
      const profile = window.ANDE ? window.ANDE.getProfile() : 'STANDARD';
      if (profile === 'ULTRA_LITE' || (subtle && profile === 'LITE')) return false;
      return true;
    }

    function schedule() {
      if (!shouldAnimate() || rafId || timerId) return;
      const delay = frameInterval - (performance.now() - lastDraw);
      if (delay > 2) {
        timerId = setTimeout(function () {
          timerId = 0;
          if (shouldAnimate()) rafId = requestAnimationFrame(tick);
        }, delay);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      rafId = 0;
      lastDraw = now;
      draw((now - startTime) * 0.001);
      schedule();
    }

    function sync() {
      stop();
      draw((performance.now() - startTime) * 0.001);
      schedule();
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', sync);
    if (window.PLATFORM && window.PLATFORM.watchMedia) {
      window.PLATFORM.watchMedia(motionMQ, function (ev) {
        reduced = ev.matches || still;
        sync();
      });
    } else if (motionMQ && typeof motionMQ.addEventListener === 'function') {
      motionMQ.addEventListener('change', function (ev) {
        reduced = ev.matches || still;
        sync();
      });
    }
    if (window.ANDE && window.ANDE.subscribe) {
      window.ANDE.subscribe(sync);
    }

    resize();
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWave);
  } else {
    initWave();
  }
})();
