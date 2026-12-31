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

    // three rings of petals, each petal a small patch of pixels — reads as a
    // rose bud rather than a sphere, and costs the same to draw
    const pts: { x: number; y: number; z: number; k: number; shade: number }[] = [];
    const rings = [
      { petals: 6, scale: 0.62, tilt: 0.62, y0: 0.12 },
      { petals: 7, scale: 0.85, tilt: 0.38, y0: 0.0 },
      { petals: 8, scale: 1.0, tilt: 0.14, y0: -0.16 },
    ];
    let order = 0;
    for (const ring of rings) {
      for (let pI = 0; pI < ring.petals; pI++) {
        const base = (pI / ring.petals) * Math.PI * 2 + ring.petals * 0.37;
        for (let u = 0; u <= 6; u++) {
          const t = u / 6; // 0 centre .. 1 tip
          for (let v = -3; v <= 3; v++) {
            const side = v / 3;
            const spread = 0.42 * (1 - 0.35 * t);
            const ang = base + side * spread;
            const rad = ring.scale * (0.28 + 0.72 * t) * (1 - 0.22 * side * side);
            const curl = ring.tilt * t * t;
            const x = Math.cos(ang) * rad;
            const z = Math.sin(ang) * rad;
            const y = ring.y0 + 0.34 - t * 0.52 + curl * 0.55 + Math.abs(side) * 0.06;
            pts.push({ x, y, z, k: order / 600, shade: 0.45 + 0.55 * (1 - Math.abs(side)) });
            order++;
          }
        }
      }
    }
    const total = pts.length;
    for (const p of pts) p.k = (p.k * 600) / total;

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
          const depth = (rz + 1) / 2;
          const light = 0.25 + 0.62 * depth * p.shade;
          const hue = 350 - 14 * (1 - light);
          const size = 2.6 * persp * 1.6;
          ctx.globalAlpha = Math.min(1, (grow - p.k) * 6);
          ctx.fillStyle = `hsl(${hue} ${66 + 22 * light}% ${22 + 44 * light}%)`;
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
