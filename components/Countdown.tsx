'use client';

import { useEffect, useMemo, useState } from 'react';

type Props = {
  target: string;           // ISO instant
  size?: 'sm' | 'md' | 'lg';
  onDone?: () => void;
  labels?: boolean;
};

const AR = new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2, useGrouping: false });

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: total <= 0,
  };
}

export default function Countdown({ target, size = 'md', onDone, labels = true }: Props) {
  const targetMs = useMemo(() => new Date(target).getTime(), [target]);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = parts((now ?? targetMs) - targetMs);
  const firedRef = useState<{ done: boolean }>({ done: false })[0];

  useEffect(() => {
    if (now === null) return;
    if (now >= targetMs && !firedRef.done) {
      firedRef.done = true;
      onDone?.();
    }
  }, [now, targetMs, onDone, firedRef]);

  const cell = size === 'lg' ? 'h-[74px] w-[70px] sm:h-[92px] sm:w-[88px] text-[34px] sm:text-[44px]' : size === 'sm' ? 'h-9 w-9 text-[15px]' : 'h-14 w-14 text-[22px]';
  const gap = size === 'lg' ? 'gap-2.5 sm:gap-3.5' : 'gap-2';

  const items = [
    { v: p.days, l: 'يوم' },
    { v: p.hours, l: 'ساعة' },
    { v: p.minutes, l: 'دقيقة' },
    { v: p.seconds, l: 'ثانية' },
  ];

  return (
    <div className={`flex items-start justify-center ${gap}`} dir="ltr">
      {items.map((it) => (
        <div key={it.l} className="flex flex-col items-center gap-2">
          <div
            className={`num ${cell} grid place-items-center rounded-2xl border border-gold/25 bg-[#0A1019]/80 font-display font-semibold text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`}
          >
            {now === null ? '--' : AR.format(it.v)}
          </div>
          {labels && <span className="text-[11px] font-medium tracking-wide text-cream/45">{it.l}</span>}
        </div>
      ))}
    </div>
  );
}
