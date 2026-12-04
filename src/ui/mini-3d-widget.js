/**
 * @fileoverview Interactive 3D Deep-Ao Geodesic Threat Sphere widget (~3 KB, zero dependencies).
 * Brings engaging, tactile 3D motion to /search and reading pages while staying ANDE-aware.
 * Supports pointer drag inertia, sector ring count sync, KEV pulse nodes, and click-to-3D portal.
 */
(function (root) {
  'use strict';

  function mountWidget(canvas) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const motionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let reduced = motionMQ.matches;
    let inView = true;

    const hints = navigator || {};
    const lightDevice = !!((hints.hardwareConcurrency && hints.hardwareConcurrency <= 2) ||
      (hints.deviceMemory && hints.deviceMemory <= 2));

    let yaw = 0.4, pitch = 0.28, velYaw = 0.008, velPitch = 0;
    let dragging = false, lastX = 0, lastY = 0, moved = false;
    let sectorRings = 1, kevNodes = 3;
    let rafId = 0, timerId = 0, lastDraw = 0;
    const interval = 1000 / (lightDevice ? 18 : 30);

    // Build geodesic sphere vertices (latitude/longitude rings)
    const latLines = [-0.55, -0.25, 0.0, 0.25, 0.55];
    const lonCount = 8;

    function project(x, y, z, cx, cy, r) {
      // Rotate Y (yaw) then X (pitch)
      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cyaw - z * syaw;
      const z1 = x * syaw + z * cyaw;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const persp = 2.6 / (2.6 - z2 * 0.65);
      return { x: cx + x1 * r * persp, y: cy + y2 * r * persp, z: z2, s: persp };
    }

    function draw(now) {
      const dpr = Math.min(window.devicePixelRatio || 1, lightDevice ? 1 : 2);
      const cw = canvas.clientWidth || 120;
      const ch = canvas.clientHeight || 56;
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw * 0.5, cy = ch * 0.5;
      const r = Math.min(cw, ch) * 0.38;
      const t = now * 0.001;

      // Soft cobalt aura
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.45);
      g.addColorStop(0, 'rgba(90, 162, 255, 0.24)');
      g.addColorStop(1, 'rgba(6, 13, 26, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);

      // Latitude rings
      ctx.lineWidth = 0.85;
      for (let li = 0; li < latLines.length; li++) {
        const lat = latLines[li] * Math.PI * 0.5;
        const rr = Math.cos(lat), yy = Math.sin(lat);
        ctx.beginPath();
        for (let step = 0; step <= 24; step++) {
          const a = (step / 24) * Math.PI * 2;
          const p = project(Math.cos(a) * rr, yy, Math.sin(a) * rr, cx, cy, r);
          if (step === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(90, 162, 255, 0.28)';
        ctx.stroke();
      }

      // Longitude meridians
      for (let lo = 0; lo < lonCount; lo++) {
        const a = (lo / lonCount) * Math.PI;
        ctx.beginPath();
        for (let step = 0; step <= 20; step++) {
          const b = (step / 20) * Math.PI * 2;
          const p = project(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), cx, cy, r);
          if (step === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = 'rgba(133, 188, 255, 0.22)';
        ctx.stroke();
      }

      // Dynamic orbital rings representing loaded sectors
      const rings = Math.min(4, Math.max(1, sectorRings));
      for (let k = 0; k < rings; k++) {
        const tilt = 0.45 + k * 0.22;
        const or = r * (1.16 + k * 0.08);
        ctx.beginPath();
        for (let s = 0; s <= 28; s++) {
          const a = (s / 28) * Math.PI * 2 + t * (0.4 + k * 0.15);
          const ox = Math.cos(a), oz = Math.sin(a);
          const oy = Math.sin(a) * Math.sin(tilt);
          const p = project(ox * (or / r), oy * (or / r), oz * Math.cos(tilt) * (or / r), cx, cy, r);
          if (s === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = k === 0 ? 'rgba(90, 162, 255, 0.55)' : 'rgba(90, 162, 255, 0.25)';
        ctx.lineWidth = k === 0 ? 1.1 : 0.75;
        ctx.stroke();
      }

      // Vermilion KEV pulse nodes on sphere surface
      const nodes = Math.min(5, Math.max(1, kevNodes));
      for (let n = 0; n < nodes; n++) {
        const a = n * 2.1 + 0.5;
        const b = (n % 2 === 0 ? 0.35 : -0.30);
        const p = project(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), cx, cy, r);
        if (p.z > -0.25) {
          const pulse = 1.8 + Math.sin(t * 3.2 + n) * 0.7;
          ctx.beginPath();
          ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
          ctx.fillStyle = '#e5534b';
          ctx.fill();
        }
      }
    }

    function shouldRun() {
      if (reduced || document.hidden || !inView) return false;
      const profile = window.ANDE ? window.ANDE.getProfile() : 'STANDARD';
      return profile !== 'ULTRA_LITE' && profile !== 'LITE';
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (timerId) { clearTimeout(timerId); timerId = 0; }
    }

    function schedule() {
      if (!shouldRun() || rafId || timerId) return;
      const delay = interval - (performance.now() - lastDraw);
      if (delay > 2) {
        timerId = setTimeout(function () { timerId = 0; if (shouldRun()) rafId = requestAnimationFrame(tick); }, delay);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      rafId = 0;
      lastDraw = now;
      if (!dragging) {
        yaw += velYaw;
        pitch += velPitch;
        velYaw = velYaw * 0.96 + 0.0075 * 0.04;
        velPitch *= 0.92;
      }
      draw(now);
      schedule();
    }

    canvas.addEventListener('pointerdown', function (ev) {
      dragging = true; moved = false; lastX = ev.clientX; lastY = ev.clientY;
      if (canvas.setPointerCapture) try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      const dx = ev.clientX - lastX, dy = ev.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      yaw += dx * 0.014;
      pitch = Math.max(-0.9, Math.min(0.9, pitch + dy * 0.014));
      velYaw = dx * 0.008;
      velPitch = dy * 0.006;
      lastX = ev.clientX; lastY = ev.clientY;
      draw(performance.now());
    });
    canvas.addEventListener('pointerup', function () {
      dragging = false;
      if (!moved && canvas.dataset.href) {
        document.documentElement.classList.add('ib-page-leaving');
        setTimeout(function () { location.assign(canvas.dataset.href); }, 135);
      }
    });

    function sync() {
      stop();
      if (!document.hidden && inView) draw(performance.now());
      schedule();
    }

    document.addEventListener('visibilitychange', sync);
    const onMotionChange = function (ev) { reduced = !!ev.matches; sync(); };
    if (motionMQ && typeof motionMQ.addEventListener === 'function') {
      motionMQ.addEventListener('change', onMotionChange);
    }
    const unsubAnde = (window.ANDE && typeof window.ANDE.subscribe === 'function')
      ? window.ANDE.subscribe(sync)
      : null;
    let observer = null;
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        inView = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.01 });
      observer.observe(canvas);
    }

    draw(performance.now());
    schedule();

    return {
      pulseSector: function (loadedCount, kevCount) {
        sectorRings = loadedCount || 1;
        if (typeof kevCount === 'number') kevNodes = Math.max(1, kevCount);
        velYaw = 0.065; // tactile spin boost when a new sector loads!
      },
      destroy: function () {
        stop();
        document.removeEventListener('visibilitychange', sync);
        if (motionMQ && typeof motionMQ.removeEventListener === 'function') {
          motionMQ.removeEventListener('change', onMotionChange);
        }
        if (unsubAnde) unsubAnde();
        if (observer) observer.disconnect();
      }
    };
  }

  root.IB_MINI3D = Object.freeze({ mountWidget });
})(typeof window !== 'undefined' ? window : globalThis);
