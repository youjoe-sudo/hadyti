'use client';

import { useRouter } from 'next/navigation';
import Countdown from '@/components/Countdown';

export default function GiftLocked({
  recipient,
  buyer,
  openAtLabel,
  openTimeLabel,
  openDateLabel,
  target,
}: {
  recipient: string;
  buyer: string;
  openAtLabel: string;
  openTimeLabel?: string;
  openDateLabel?: string;
  target: string;
}) {
  const router = useRouter();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div className="glow-gold pointer-events-none absolute inset-0 opacity-90" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[110px]" />

      <div className="relative w-full max-w-md">
        <div className="rounded-[30px] border border-gold/25 bg-gradient-to-b from-[#101827] to-[#080D15] p-7 text-center shadow-card sm:p-9">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/35 bg-gold/[0.08]">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="10.5" width="16" height="10" rx="2" />
              <path d="M4 10.5h16M12 10.5V21M8.5 10.5a2.5 2.5 0 110-5c1.8 0 3.5 5 3.5 5M15.5 10.5a2.5 2.5 0 100-5C13.7 5.5 12 10.5 12 10.5" />
            </svg>
          </div>

          <p className="mt-6 text-[11.5px] tracking-[0.22em] text-gold/70">هدية لـ</p>
          <h1 className="mt-2 font-display text-[34px] font-semibold leading-tight text-cream sm:text-[42px]">{recipient}</h1>
          <p className="mt-2.5 text-[12.5px] text-cream/40">من {buyer}</p>

          <div className="my-7 h-px w-full bg-gradient-to-l from-transparent via-gold/20 to-transparent" />

          <p className="mb-4 text-[12px] text-cream/35">بتفتح بعد</p>
          <Countdown target={target} size="lg" onDone={() => router.refresh()} />

          {openTimeLabel && (
            <div className="mt-7 flex items-center justify-center gap-2 text-[12.5px] text-cream/45">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              <span>{openDateLabel} — {openTimeLabel}</span>
            </div>
          )}

          <p className="mt-5 text-[12.5px] leading-relaxed text-cream/30">
            حاجة بتتجهز لك بخصوصية.
            <br />
            استنى اللحظة 🤍
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] tracking-[0.25em] text-cream/20">HADYTI · هديتي</p>
      </div>
    </div>
  );
}
