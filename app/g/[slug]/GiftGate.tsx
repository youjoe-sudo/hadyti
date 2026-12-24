'use client';

import { useState } from 'react';

export default function GiftGate({ slug }: { slug: string }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/gift/${slug}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: value }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setError(json.error === 'empty' ? 'اكتب كلمة السر الأول.' : 'كلمة السر غلط. جرّب تاني.');
      setShake((s) => s + 1);
      setValue('');
    } catch {
      setError('مش عارف أوصل. جرّب تاني بعد شوية.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      className="gift-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6"
      style={{ background: 'radial-gradient(120% 80% at 50% 0%, #3A1220 0%, #1B080E 45%, #0A0406 100%)' }}
    >
      <div className="gift-stars pointer-events-none absolute inset-0" />

      <div key={shake} className={shake ? 'gate-shake' : ''}>
        <div className="relative mx-auto grid h-[86px] w-[86px] place-items-center rounded-full border border-[#E0B04A]/30 bg-[#1A0A0F]/70">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="1.4" strokeLinecap="round">
            <rect x="4.5" y="10.5" width="15" height="10" rx="2.4" />
            <path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" />
            <circle cx="12" cy="15.5" r="1.3" fill="#E0B04A" stroke="none" />
          </svg>
        </div>
      </div>

      <h1 className="relative mt-8 font-kufi text-[24px] text-[#F6EBD6] sm:text-[28px]">الهدية دي مقفولة</h1>
      <p className="relative mt-3 max-w-[300px] text-center font-serifAr text-[14px] leading-relaxed text-[#E3C9A0]/70">
        اكتب كلمة السر اللي وصلتك عشان تفتحها.
      </p>

      <form onSubmit={submit} className="relative mt-9 w-full max-w-[300px]">
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="كلمة السر"
          autoComplete="off"
          dir="ltr"
          className="w-full rounded-xl border border-[#E0B04A]/25 bg-[#170A0E]/80 px-4 py-3 text-center font-serifEn text-[17px] tracking-[0.2em] text-[#F6EBD6] outline-none placeholder:tracking-normal placeholder:font-sans placeholder:text-[13px] placeholder:text-[#E3C9A0]/35 focus:border-[#E0B04A]/70"
        />
        <button
          type="submit"
          disabled={busy}
          className="mt-4 w-full rounded-xl bg-gradient-to-b from-[#F3D79A] to-[#D8A63F] py-3 font-kufi text-[15px] font-semibold text-[#2A1A0E] shadow-[0_18px_40px_-18px_rgba(224,176,74,0.6)] disabled:opacity-60"
        >
          {busy ? 'لحظة…' : 'افتح'}
        </button>
        {error && (
          <p role="alert" className="mt-4 text-center font-serifAr text-[13.5px] text-[#E88A8A]">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
