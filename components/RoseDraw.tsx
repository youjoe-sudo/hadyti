'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Stroke = { d: string; delay: number; width: number; opacity: number };

const CX = 120;
const CY = 112;

function polar(angle: number, radius: number, squash = 1): [number, number] {
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius * squash];
}

function buildRose(): Stroke[] {
  const strokes: Stroke[] = [];
  let t = 0;

  // the tight spiral in the middle of the bloom
  const spiral: string[] = [];
  for (let i = 0; i <= 150; i++) {
    const p = i / 150;
    const a = p * Math.PI * 5.4;
    const r = 2.5 + p * 15;
    const [x, y] = polar(a, r, 0.92);
    spiral.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  strokes.push({ d: spiral.join(' '), delay: 0, width: 2.2, opacity: 0.95 });
  t = 900;

  // rings of petals, inner to outer
  const rings = [
    { r: 24, count: 5, span: 2.0, rot: 0.35, squash: 0.94, w: 2.0 },
    { r: 42, count: 6, span: 1.7, rot: 0.95, squash: 0.9, w: 1.9 },
    { r: 61, count: 7, span: 1.45, rot: 0.15, squash: 0.86, w: 1.85 },
    { r: 80, count: 8, span: 1.25, rot: 0.75, squash: 0.82, w: 1.75 },
    { r: 97, count: 9, span: 1.05, rot: 0.4, squash: 0.78, w: 1.6 },
  ];

  for (const ring of rings) {
    for (let k = 0; k < ring.count; k++) {
      const a = (k / ring.count) * Math.PI * 2 + ring.rot;
      const [x0, y0] = polar(a - ring.span / 2, ring.r, ring.squash);
      const [x1, y1] = polar(a + ring.span / 2, ring.r, ring.squash);
      strokes.push({
        d: `M${x0.toFixed(1)} ${y0.toFixed(1)} A${ring.r} ${(ring.r * ring.squash).toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`,
        delay: t,
        width: ring.w,
        opacity: 0.9 - ring.r / 900,
      });
      t += 70;
    }
    t += 120;
  }

  // stem and two leaves, drawn last
  const stemDelay = t + 150;
  strokes.push({ d: `M${CX} ${CY + 84} C ${CX - 5} ${CY + 130}, ${CX + 6} ${CY + 160}, ${CX - 2} ${CY + 205}`, delay: stemDelay, width: 2.6, opacity: 0.9 });
  strokes.push({ d: `M${CX - 3} ${CY + 140} C ${CX - 26} ${CY + 128}, ${CX - 42} ${CY + 142}, ${CX - 44} ${CY + 158} C ${CX - 26} ${CY + 162}, ${CX - 10} ${CY + 152}, ${CX - 3} ${CY + 140} Z`, delay: stemDelay + 380, width: 1.9, opacity: 0.85 });
  strokes.push({ d: `M${CX + 1} ${CY + 168} C ${CX + 24} ${CY + 156}, ${CX + 42} ${CY + 168}, ${CX + 46} ${CY + 184} C ${CX + 26} ${CY + 190}, ${CX + 8} ${CY + 180}, ${CX + 1} ${CY + 168} Z`, delay: stemDelay + 700, width: 1.9, opacity: 0.85 });

  return strokes;
}

export default function RoseDraw() {
  const strokes = useMemo(buildRose, []);
  const ref = useRef<HTMLDivElement | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-center">
      <svg viewBox="0 0 240 330" className="h-auto w-[240px] sm:w-[280px]" role="img" aria-label="وردة بتترسم">
        <defs>
          <linearGradient id="roseInk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E8A0AE" />
            <stop offset="55%" stopColor="#C64562" />
            <stop offset="100%" stopColor="#8E1F3C" />
          </linearGradient>
          <linearGradient id="roseLeaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6E9E6A" />
            <stop offset="100%" stopColor="#2F5A3A" />
          </linearGradient>
          <filter id="roseGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#roseGlow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {strokes.map((s, i) => (
            <path
              key={i}
              d={s.d}
              pathLength={1}
              stroke={i >= strokes.length - 3 ? 'url(#roseLeaf)' : 'url(#roseInk)'}
              strokeWidth={s.width}
              strokeOpacity={s.opacity}
              style={{
                strokeDasharray: 1,
                strokeDashoffset: drawn ? 0 : 1,
                transition: `stroke-dashoffset ${i >= strokes.length - 3 ? 1.1 : 1.35}s cubic-bezier(0.4, 0, 0.2, 1) ${s.delay}ms`,
              }}
            />
          ))}
        </g>
      </svg>
      <p className="mt-2 font-serifAr text-[12.5px] text-[var(--g-accent)]/70">وردتك بتترسم قدامك</p>
    </div>
  );
}
