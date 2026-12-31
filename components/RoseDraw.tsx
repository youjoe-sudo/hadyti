'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Stroke = { d: string; delay: number; width: number; opacity: number };

const CX = 120;
const CY = 112;

function polar(angle: number, radius: number, squash = 1): [number, number] {
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius * squash];
}

function teardrop(cx: number, cy: number, angleDeg: number, len: number, w: number, squash = 0.92): string {
  const a = (angleDeg * Math.PI) / 180;
  const rot = (x: number, y: number): [number, number] => {
    const rx = x * Math.cos(a) - y * Math.sin(a);
    const ry = (x * Math.sin(a) + y * Math.cos(a)) * squash;
    return [cx + rx, cy + ry];
  };
  const pts = [rot(0, 0), rot(-w, -len * 0.32), rot(-w * 0.95, -len * 0.82), rot(0, -len), rot(w * 0.95, -len * 0.82), rot(w, -len * 0.32), rot(0, 0)];
  const f = (v: [number, number]) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`;
  return `M${f(pts[0])} C${f(pts[1])} ${f(pts[2])} ${f(pts[3])} C${f(pts[4])} ${f(pts[5])} ${f(pts[6])}`;
}

function buildRose(): Stroke[] {
  const strokes: Stroke[] = [];
  let t = 0;

  // tight spiral in the middle of the bloom
  const spiral: string[] = [];
  for (let i = 0; i <= 130; i++) {
    const q = i / 130;
    const a = q * Math.PI * 4.6;
    const r = 1.5 + q * 11;
    const [x, y] = polar(a, r, 0.92);
    spiral.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  strokes.push({ d: spiral.join(' '), delay: 0, width: 2.1, opacity: 0.95 });
  t = 800;

  // overlapping petals: each ring points outward from the last
  const rings = [
    { count: 4, base: 3, len: 26, w: 15, rot: 18 },
    { count: 5, base: 9, len: 33, w: 17, rot: 54 },
    { count: 6, base: 15, len: 38, w: 18, rot: 12 },
    { count: 7, base: 21, len: 41, w: 18, rot: 36 },
  ];

  for (const ring of rings) {
    for (let k = 0; k < ring.count; k++) {
      const angle = (k / ring.count) * 360 + ring.rot;
      strokes.push({
        d: teardrop(CX, CY, angle, ring.len, ring.w),
        delay: t,
        width: 1.9,
        opacity: 0.92,
      });
      t += 95;
    }
    t += 90;
  }

  const stemDelay = t + 120;
  strokes.push({ d: `M${CX} ${CY + 30} C ${CX - 6} ${CY + 90}, ${CX + 7} ${CY + 140}, ${CX - 2} ${CY + 205}`, delay: stemDelay, width: 2.6, opacity: 0.9 });
  strokes.push({ d: `M${CX - 3} ${CY + 128} C ${CX - 26} ${CY + 116}, ${CX - 42} ${CY + 130}, ${CX - 44} ${CY + 146} C ${CX - 26} ${CY + 150}, ${CX - 10} ${CY + 140}, ${CX - 3} ${CY + 128} Z`, delay: stemDelay + 380, width: 1.9, opacity: 0.85 });
  strokes.push({ d: `M${CX + 1} ${CY + 158} C ${CX + 24} ${CY + 146}, ${CX + 42} ${CY + 158}, ${CX + 46} ${CY + 174} C ${CX + 26} ${CY + 180}, ${CX + 8} ${CY + 170}, ${CX + 1} ${CY + 158} Z`, delay: stemDelay + 700, width: 1.9, opacity: 0.85 });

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
