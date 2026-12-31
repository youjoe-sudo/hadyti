'use client';

import { useEffect, useRef } from 'react';

/**
 * A digital rose made of pixels: it fills in with colour and then keeps
 * turning. Points are pre-computed once, so each frame is just 700 small
 * squares — cheap enough for an Android phone.
 */
export default function PixelRose() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    const N = 760;
    const pts: { x: number; y: number; z: number; k: number }[] = [];
    const GA = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const y = 1 - 2 * t; // 1 top .. -1 bottom
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const a = GA * i;
      const petal = 0.82 + 0.18 * Math.sin(5 * a + 2.4 * t * Math.PI);
      const r = rad * petal;
      pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: t });
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const fit = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let angle = 0;
    let raf = 0;
    let last = 0;

    const draw = (now: number) => {
      if (now - last > 30) {
        last = now;
        const grow = Math.min(1, (now - start) / 2200);
        if (!reduce) angle += 0.012;
        ctx.clearRect(0, 0, w, h);
        const S = Math.min(w, h) * 0.38;
        const cx = w / 2;
        const cy = h / 2;
        const ca = Math.cos(angle);
        const sa = Math.sin(angle);
        for (const p of pts) {
          if (p.k > grow) continue;
          const rx = p.x * ca - p.z * sa;
          const rz = p.x * sa + p.z * ca;
          const persp = 1 / (1.9 - rz * 0.55);
          const sx = cx + rx * S * persp * 1.6;
          const sy = cy + p.y * S * persp * 1.6;
          const shade = 0.55 + 0.45 * ((rz + 1) / 2);
          const light = 0.35 + 0.5 * (1 - (p.y + 1) / 2);
          const hue = 348 - 12 * (1 - light);
          const size = 2.4 * persp * 1.6;
          ctx.globalAlpha = Math.min(1, (grow - p.k) * 6);
          ctx.fillStyle = `hsl(${hue} ${68 + 18 * light}% ${28 + 34 * light * shade}%)`;
          ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px]">
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[#C21F3A]/10 blur-3xl" />
      <canvas ref={canvas} className="relative h-full w-full" aria-label="وردة" role="img" />
    </div>
  );
}
