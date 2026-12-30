'use client';

import { useEffect, useState } from 'react';

/**
 * Shown once, when the gift unlocks during the New Year window and before the
 * envelope: a soft glow, "Happy New Year 2027", then a "بحبك يا …" line with
 * hearts after the reader taps the button. Pure CSS animation, no images.
 */
export default function NewYearIntro({
  recipient,
  fontCls,
  onDone,
}: {
  recipient: string;
  fontCls: string;
  onDone: () => void;
}) {
  const [step, setStep] = useState<'ny' | 'love'>('ny');

  useEffect(() => {
    if (step !== 'love') return;
    const t = setTimeout(onDone, 4200);
    return () => clearTimeout(t);
  }, [step, onDone]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#07090F]">
      {/* soft light behind the words */}
      <div className="ny-glow pointer-events-none absolute inset-0" />
      <div className="ny-rays pointer-events-none absolute inset-0" />

      <div className="relative flex h-full flex-col items-center justify-center px-7 text-center">
        {step === 'ny' ? (
          <div className="ny-in">
            <p className="font-marcellus text-[11px] uppercase tracking-[0.5em] text-[#E0B04A]/70">2027</p>
            <h2 className="ny-shine mt-4 font-marcellus text-[34px] leading-[1.15] sm:text-[46px]">
              Happy New Year
            </h2>
            <p className="mt-3 font-marcellus text-[30px] tracking-[0.18em] text-[#F6EBD6] sm:text-[40px]">2027</p>
            <p className="mt-6 font-kufi text-[14px] leading-relaxed text-cream/55">
              كل سنة وانتِ طيبة، وسنة جديدة تبقى فيها أسعد
            </p>

            <button
              type="button"
              onClick={() => setStep('love')}
              className="mt-10 w-full max-w-[300px] rounded-full bg-gradient-to-b from-[#F0D89A] to-[#C79B3C] px-6 py-4 text-[14px] font-semibold text-[#2A1E08] shadow-[0_18px_40px_-18px_rgba(224,176,74,0.9)] transition-transform active:scale-[0.98]"
            >
              آه أكيد أكمل معاكي السنة الجديدة
            </button>
          </div>
        ) : (
          <div className="ny-in relative">
            <div className="pointer-events-none absolute inset-0 -z-10">
              {Array.from({ length: 10 }).map((_, i) => (
                <span
                  key={i}
                  className="ny-heart"
                  style={{
                    left: `${8 + ((i * 37) % 84)}%`,
                    animationDelay: `${i * 0.32}s`,
                    fontSize: `${13 + (i % 4) * 5}px`,
                  }}
                >
                  ♥
                </span>
              ))}
            </div>
            <p className={`${fontCls} text-[40px] leading-[1.4] text-[#F9EEDC] sm:text-[52px]`}>
              بحبك يا {recipient}
            </p>
            <p className="mt-4 font-kufi text-[13px] text-cream/45">وكل سنة وأنتِ اللي معايا</p>
          </div>
        )}
      </div>
    </div>
  );
}
