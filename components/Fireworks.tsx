'use client';

import { useEffect, useRef } from 'react';

/** Light canvas fireworks: a burst every ~1.1s for a while, then it stops itself. */
export default function Fireworks({ seconds = 16 }: { seconds?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = el.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let stop = false;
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

    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; hue: number };
    let parts: P[] = [];

    const burst = () => {
      const cx = w * (0.2 + Math.random() * 0.6);
      const cy = h * (0.18 + Math.random() * 0.34);
      const hue = [42, 8, 340, 45][Math.floor(Math.random() * 4)];
      const n = 26;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
        const sp = 1.2 + Math.random() * 2.1;
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 46 + Math.random() * 26, hue: hue + (Math.random() * 14 - 7) });
      }
    };

    const start = performance.now();
    let last = 0;
    let nextBurst = 0;

    const frame = (now: number) => {
      if (stop) return;
      const elapsed = now - start;
      if (elapsed > seconds * 1000) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      if (now - last > 32) {
        last = now;
        if (now > nextBurst) {
          burst();
          nextBurst = now + 900 + Math.random() * 500;
        }
        ctx.clearRect(0, 0, w, h);
        parts = parts.filter((p) => p.life < p.max);
        for (const p of parts) {
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.035;
          p.vx *= 0.985;
          p.vy *= 0.985;
          const t = 1 - p.life / p.max;
          ctx.globalAlpha = Math.max(0, t);
          ctx.fillStyle = `hsl(${p.hue} 85% ${62 + 18 * t}%)`;
          ctx.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onResize = () => fit();
    window.addEventListener('resize', onResize);
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [seconds]);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
