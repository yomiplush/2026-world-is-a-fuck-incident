/**
 * @fileoverview PS3 XMB-inspired silky luminous wave background layer.
 * Renders behind the 3D scene canvas (#stage > #wave-bg), respects prefers-reduced-motion,
 * background-tab visibility, low-end device budgets, and ANDE ULTRA_LITE/LITE profiles.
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
    const motionMQ = window.PLATFORM ? window.PLATFORM.media('(prefers-reduced-motion: reduce)') : { matches: false };
    let reduced = motionMQ.matches || still;

    const hints = navigator || {};
    const light = !!((hints.hardwareConcurrency && hints.hardwareConcurrency <= 2) ||
      (hints.deviceMemory && hints.deviceMemory <= 2) ||
      (hints.connection && hints.connection.saveData));

    const targetFps = light ? 18 : 30;
    const frameInterval = 1000 / targetFps;

    // 5 silky overlapping XMB-style ribbons
    const ribbons = [
      { yFrac: 0.54, amp: 56, freq: 0.0018, speed: 0.32, phase: 0.0, thick: 92, colorA: 'rgba(36, 128, 224, 0.22)', colorB: 'rgba(88, 224, 255, 0.03)', edge: 'rgba(120, 230, 255, 0.34)' },
      { yFrac: 0.58, amp: 46, freq: 0.0023, speed: -0.26, phase: 1.4, thick: 74, colorA: 'rgba(88, 224, 255, 0.20)', colorB: 'rgba(56, 242, 194, 0.02)', edge: 'rgba(145, 242, 255, 0.42)' },
      { yFrac: 0.62, amp: 64, freq: 0.0014, speed: 0.21, phase: 2.8, thick: 110, colorA: 'rgba(72, 86, 232, 0.24)', colorB: 'rgba(30, 48, 120, 0.02)', edge: 'rgba(130, 165, 255, 0.28)' },
      { yFrac: 0.50, amp: 38, freq: 0.0029, speed: 0.41, phase: 4.1, thick: 48, colorA: 'rgba(56, 242, 194, 0.14)', colorB: 'rgba(56, 242, 194, 0.01)', edge: 'rgba(110, 255, 215, 0.30)' },
      { yFrac: 0.66, amp: 30, freq: 0.0021, speed: -0.18, phase: 5.2, thick: 42, colorA: 'rgba(255, 181, 69, 0.09)', colorB: 'rgba(255, 181, 69, 0.00)', edge: 'rgba(255, 205, 120, 0.24)' }
    ];

    // Subtle floating XMB bokeh dust motes
    const motes = [];
    const moteCount = light ? 10 : 22;
    for (let i = 0; i < moteCount; i++) {
      motes.push({
        x: (i * 0.6180339) % 1,
        y: 0.32 + ((i * 0.381966) % 0.42),
        r: 0.8 + (i % 3) * 0.7,
        speed: 0.008 + (i % 5) * 0.004,
        alpha: 0.12 + (i % 4) * 0.07
      });
    }

    let w = 1, h = 1;
    let rafId = 0, timerId = 0;
    let lastDraw = 0;
    let startTime = performance.now();

    function resize() {
      // Soft half-DPR raster keeps silk ribbons ultra-smooth at minimal GPU/CPU cost
      const scale = light ? 0.55 : 0.75;
      w = Math.max(320, Math.floor(window.innerWidth * scale));
      h = Math.max(240, Math.floor(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      draw((performance.now() - startTime) * 0.001);
    }

    function waveY(r, x, t) {
      const nx = x / w;
      const base = h * r.yFrac;
      const w1 = Math.sin(x * r.freq + t * r.speed + r.phase) * r.amp;
      const w2 = Math.cos(x * r.freq * 0.55 - t * r.speed * 0.7 + r.phase * 1.3) * (r.amp * 0.55);
      const envelope = 0.65 + 0.35 * Math.sin(nx * Math.PI);
      return base + (w1 + w2) * envelope;
    }

    function draw(t) {
      // Deep obsidian-to-midnight-sapphire atmospheric backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#04070e');
      bg.addColorStop(0.52, '#071122');
      bg.addColorStop(1, '#040812');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft radial core glow behind the waves
      const glow = ctx.createRadialGradient(w * 0.62, h * 0.52, 10, w * 0.62, h * 0.52, Math.max(w, h) * 0.58);
      glow.addColorStop(0, 'rgba(42, 130, 215, 0.16)');
      glow.addColorStop(0.55, 'rgba(32, 62, 140, 0.07)');
      glow.addColorStop(1, 'rgba(4, 7, 14, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Additive silky wave ribbons
      ctx.globalCompositeOperation = 'lighter';
      const step = light ? 28 : 18;
      for (let i = 0; i < ribbons.length; i++) {
        const r = ribbons[i];
        const grad = ctx.createLinearGradient(0, h * r.yFrac - r.thick, 0, h * r.yFrac + r.thick * 1.4);
        grad.addColorStop(0, r.colorA);
        grad.addColorStop(1, r.colorB);

        ctx.beginPath();
        ctx.moveTo(0, waveY(r, 0, t));
        for (let x = step; x <= w + step; x += step) {
          ctx.lineTo(x, waveY(r, x, t));
        }
        // Silky lower fold
        for (let x = w + step; x >= 0; x -= step) {
          const fold = r.thick * (0.55 + 0.45 * Math.sin(x * 0.0025 - t * 0.25 + r.phase));
          ctx.lineTo(x, waveY(r, x, t) + fold);
        }
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp luminous silk crest highlight
        ctx.beginPath();
        ctx.moveTo(0, waveY(r, 0, t));
        for (let x = step; x <= w + step; x += step) {
          ctx.lineTo(x, waveY(r, x, t));
        }
        ctx.strokeStyle = r.edge;
        ctx.lineWidth = light ? 1.1 : 1.35;
        ctx.stroke();
      }

      // Gentle bokeh particles drifting across the wave crest
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const px = ((m.x + t * m.speed) % 1.08 - 0.04) * w;
        const py = m.y * h + Math.sin(t * 0.8 + i) * 10;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(160, 235, 255, ' + m.alpha + ')';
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
      if (profile === 'ULTRA_LITE') return false;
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
