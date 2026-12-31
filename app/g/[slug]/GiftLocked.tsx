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
        <span key={k} className="flip-num font-playfair text-[42px] font-light leading-none text-[#F4E3C2] sm:text-[58px]">
          {String(shown).padStart(2, '0')}
        </span>
      </div>
      <span className="font-kufi text-[12px] tracking-wide text-[#D8B978]/70 sm:text-[13px]">{label}</span>
    </div>
  );
}

export default function GiftLocked({
  recipient,
  fontCls = 'font-ruqaa',
  openDateLabel,
  openTimeLabel,
  target,
  hasPassword = false,
}: {
  recipient: string;
  fontCls?: string;
  openAtLabel?: string;
  openDateLabel?: string;
  openTimeLabel?: string;
  target: string;
  hasPassword?: boolean;
}) {
  const router = useRouter();
  const c = useCountdown(target);
  const [ready, setReady] = useState(false);
  const [askPass, setAskPass] = useState(false);
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (c.done && !c.fired.current) {
      c.fired.current = true;
      if (hasPassword) setAskPass(true);
      else setTimeout(() => router.refresh(), 1200);
    }
  }, [c.done, c.fired, router, hasPassword]);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setPwErr(null);
    try {
      const res = await fetch(`/api/gift/${window.location.pathname.split('/').pop()}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      setPwErr('كلمة السر غلط. جرّب تاني.');
      setPw('');
    } catch {
      setPwErr('مش عارف أوصل. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gift-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div className="gift-stars pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E0B04A]/[0.06] blur-[100px]" />

      <div className={`relative w-full max-w-lg text-center transition-all duration-[1600ms] ${ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
        {askPass ? (
          <form onSubmit={unlock} className="mx-auto w-full max-w-[320px]">
            <p className="font-serifAr text-[15px] text-[#EBCF9E]">الهدية جاهزة — اكتب كلمة السر</p>
            <input
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              type="text"
              dir="ltr"
              className="mt-4 w-full rounded-xl border border-[#E0B04A]/30 bg-[#12070A]/70 px-4 py-3 text-center font-serifEn text-[18px] tracking-[0.2em] text-[#F6EBD6] outline-none focus:border-[#E0B04A]/70"
              placeholder="••••"
            />
            {pwErr && <p className="mt-2 text-[12.5px] text-[#E6A3A9]">{pwErr}</p>}
            <button type="submit" disabled={busy} className="mt-4 w-full rounded-xl bg-gradient-to-b from-[#F0D89A] to-[#C79B3C] py-3 text-[14px] font-semibold text-[#2A1E08]">
              افتح الهدية
            </button>
            <h1 className={`mt-8 ${fontCls} text-[34px] leading-[1.35] text-[#F6EBD6]`}>{recipient}</h1>
          </form>
        ) : (
          <>
            <div className="flex items-start justify-center gap-2.5 sm:gap-4" dir="ltr">
              <FlipCard value={c.days} label="يوم" />
              <FlipCard value={c.hours} label="ساعة" />
              <FlipCard value={c.minutes} label="دقيقة" />
              <FlipCard value={c.seconds} label="ثانية" />
            </div>

            <div className="mx-auto my-8 h-px w-24 bg-gradient-to-l from-transparent via-[#E0B04A]/50 to-transparent" />

            <p className="font-marcellus text-[12px] uppercase tracking-[0.42em] text-[#D8B978]/70">a gift for</p>
            <h1 className={`mt-3 ${fontCls} text-[46px] leading-[1.35] text-[#F6EBD6] sm:text-[64px]`}>{recipient}</h1>
          </>
        )}

        <p className="mt-10 font-serifAr text-[15px] leading-relaxed text-[#EBCF9E] sm:text-[17px]">
          تفتح {openDateLabel}
          <span className="mx-2 text-[#E0B04A]/50">·</span>
          {openTimeLabel}
        </p>
      </div>
    </div>
  );
}
