"use client";

import { useEffect, useRef } from "react";

/**
 * A small interactive point sphere drawn with Canvas 2D (no second WebGL context).
 * Points are distributed on a Fibonacci sphere and slowly reorganise between a
 * sphere and a ring, echoing the hero's particle language. Pauses off-screen.
 */
export function ParticleOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 420 : 760;
    const pts = new Float32Array(N * 3);
    const ring = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts[i * 3] = Math.cos(th) * r;
      pts[i * 3 + 1] = y;
      pts[i * 3 + 2] = Math.sin(th) * r;
      const a = (i / N) * Math.PI * 2;
      const rr = 1.05 + Math.sin(i * 12.9898) * 0.06;
      ring[i * 3] = Math.cos(a) * rr;
      ring[i * 3 + 1] = Math.sin(i * 78.233) * 0.05;
      ring[i * 3 + 2] = Math.sin(a) * rr;
      seed[i] = (Math.sin(i * 43758.5453) + 1) / 2;
    }

    let w = 0,
      h = 0,
      dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let visible = false;
    let t = 0;
    let last = performance.now();

    const draw = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;
      const rotY = t * 0.25 + pointer.x * 0.8;
      const rotX = -0.35 + pointer.y * 0.5;
      const cyR = Math.cos(rotY),
        syR = Math.sin(rotY),
        cxR = Math.cos(rotX),
        sxR = Math.sin(rotX);
      // morph between sphere and ring
      const m = reduced ? 0 : (Math.sin(t * 0.35) * 0.5 + 0.5) ** 3;

      for (let i = 0; i < N; i++) {
        const s = seed[i];
        const mi = Math.min(1, Math.max(0, m * 1.6 - s * 0.6));
        let x = pts[i * 3] + (ring[i * 3] - pts[i * 3]) * mi;
        let y = pts[i * 3 + 1] + (ring[i * 3 + 1] - pts[i * 3 + 1]) * mi;
        let z = pts[i * 3 + 2] + (ring[i * 3 + 2] - pts[i * 3 + 2]) * mi;
        // breathing
        const b = 1 + Math.sin(t * 1.3 + s * 20) * 0.015;
        x *= b;
        y *= b;
        z *= b;
        // rotate
        const x1 = cyR * x + syR * z;
        const z1 = -syR * x + cyR * z;
        const y1 = cxR * y - sxR * z1;
        const z2 = sxR * y + cxR * z1;
        const persp = 2.6 / (2.6 - z2);
        const px = cx + x1 * R * persp;
        const py = cy + y1 * R * persp;
        const depth = (z2 + 1) / 2; // 0 back → 1 front
        const alpha = 0.22 + depth * 0.78;
        const size = (0.9 + depth * 1.5) * (small ? 1 : 1.15);
        ctx.fillStyle = s > 0.93 ? `rgba(169,199,255,${alpha})` : `rgba(233,237,243,${alpha})`;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    if (reduced) draw();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full touch-pan-y" aria-hidden />;
}
