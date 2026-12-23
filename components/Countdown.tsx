'use client';

import { useEffect, useMemo, useState } from 'react';

type Props = {
  target: string;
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
  };
}

export default function Countdown({ target, size = 'md', onDone, labels = true }: Props) {
  const targetMs = useMemo(() => new Date(target).getTime(), [target]);
  // start from a real clock so the server render never shows a placeholder
  const [now, setNow] = useState<number>(() => Date.now());
  const [fired, setFired] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!fired && now >= targetMs) {
      setFired(true);
      onDone?.();
    }
  }, [now, targetMs, fired, onDone]);

  const p = parts(now - targetMs);

  const cell =
    size === 'lg'
      ? 'h-[76px] w-[72px] sm:h-[96px] sm:w-[92px] text-[32px] sm:text-[42px]'
      : size === 'sm'
      ? 'h-9 w-9 text-[15px]'
      : 'h-14 w-14 text-[22px]';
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
            suppressHydrationWarning
            className={`num ${cell} grid place-items-center rounded-2xl border border-gold/25 bg-[#0A1019]/80 font-display font-semibold text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`}
          >
            {AR.format(it.v)}
          </div>
          {labels && <span className="text-[11px] font-medium tracking-wide text-cream/45">{it.l}</span>}
        </div>
      ))}
    </div>
  );
}
