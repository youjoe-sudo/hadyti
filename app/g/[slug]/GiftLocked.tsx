'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

function useCountdown(targetIso: string) {
  const target = new Date(targetIso).getTime();
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: total <= 0,
    fired,
  };
}

function FlipCard({ value, label }: { value: number; label: string }) {
  const [shown, setShown] = useState(value);
  const [k, setK] = useState(0);

  useEffect(() => {
    if (value !== shown) {
      setShown(value);
      setK((x) => x + 1);
    }
  }, [value, shown]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flip-card grid h-[92px] w-[76px] place-items-center overflow-hidden rounded-2xl sm:h-[124px] sm:w-[104px]">
        <span key={k} className="flip-num font-serifEn text-[42px] font-light leading-none text-[#F4E3C2] sm:text-[58px]">
          {String(shown).padStart(2, '0')}
        </span>
      </div>
      <span className="font-serifAr text-[12px] tracking-wide text-[#D8B978]/70 sm:text-[13px]">{label}</span>
    </div>
  );
}

export default function GiftLocked({
  recipient,
  buyer,
  openDateLabel,
  openTimeLabel,
  target,
}: {
  recipient: string;
  buyer: string;
  openAtLabel?: string;
  openDateLabel?: string;
  openTimeLabel?: string;
  target: string;
}) {
  const router = useRouter();
  const c = useCountdown(target);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (c.done && !c.fired.current) {
      c.fired.current = true;
      setTimeout(() => router.refresh(), 1200);
    }
  }, [c.done, c.fired, router]);

  return (
    <div className="gift-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div className="gift-stars pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E0B04A]/[0.06] blur-[100px]" />

      <div className={`relative w-full max-w-lg text-center transition-all duration-[1600ms] ${ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
        <p className="font-serifEn text-[12px] uppercase tracking-[0.42em] text-[#D8B978]/70">a gift for</p>
        <h1 className="mt-3 font-serifAr text-[46px] leading-[1.25] text-[#F6EBD6] sm:text-[64px]">{recipient}</h1>
        <p className="mt-3 font-serifAr text-[13.5px] text-[#E3C9A0]/60">من {buyer}</p>

        <div className="mx-auto my-9 h-px w-24 bg-gradient-to-l from-transparent via-[#E0B04A]/50 to-transparent" />

        <div className="flex items-start justify-center gap-2.5 sm:gap-4" dir="ltr">
          <FlipCard value={c.days} label="يوم" />
          <FlipCard value={c.hours} label="ساعة" />
          <FlipCard value={c.minutes} label="دقيقة" />
          <FlipCard value={c.seconds} label="ثانية" />
        </div>

        <p className="mt-10 font-serifAr text-[15px] leading-relaxed text-[#EBCF9E] sm:text-[17px]">
          تفتح {openDateLabel}
          <span className="mx-2 text-[#E0B04A]/50">·</span>
          {openTimeLabel}
        </p>
      </div>
    </div>
  );
}
