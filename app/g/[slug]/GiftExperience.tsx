'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Photo = { url: string; month: string };

type Props = {
  recipient: string;
  buyer: string;
  message: string;
  photos: Photo[];
  songTitle: string;
  songArtist: string;
  audioUrl: string | null;
};

const DODGES = [
  'لسه بتفكر؟',
  'خد وقتك…',
  'مش مستعجل عليك',
  'بس أنا هنا',
  'الزرار ده عنده مزاج',
  'جرّب تاني بعد شوية',
];

export default function GiftExperience({ recipient, buyer, message, photos, songTitle, songArtist, audioUrl }: Props) {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dodges, setDodges] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [line, setLine] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => {
    const all = message.split('\n').map((l) => l.trim()).filter(Boolean);
    // the recipient name is already typed at the top of the sheet
    if (all.length > 1 && all[0].replace(/[،,:]+$/, '') === recipient) return all.slice(1);
    return all;
  }, [message, recipient]);
  const surrendered = dodges >= 6;

  useEffect(() => {
    if (!opened || !audioUrl) return;
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.8;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [opened, audioUrl]);

  function toggleAudio() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  }

  function dodge() {
    if (surrendered) return;
    const next = dodges + 1;
    setDodges(next);
    setLine(DODGES[(next - 1) % DODGES.length]);
    setOffset({ x: (Math.random() - 0.5) * 180, y: (Math.random() - 0.5) * 70 });
  }

  function go(dir: -1 | 1) {
    const el = scroller.current;
    if (!el) return;
    const next = Math.min(photos.length - 1, Math.max(0, index + dir));
    setIndex(next);
    const child = el.children[next] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  return (
    <div className="gift-bg relative min-h-screen overflow-x-hidden">
      <div className="gift-stars pointer-events-none fixed inset-0" />
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          onTimeUpdate={(e) => {
            const a = e.currentTarget;
            if (a.duration) setProgress(a.currentTime / a.duration);
          }}
        />
      )}

      {/* ── envelope ─────────────────────────────── */}
      <div
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 transition-all duration-[1600ms] ${
          opened ? 'pointer-events-none -translate-y-6 opacity-0' : 'opacity-100'
        }`}
        style={{ background: 'radial-gradient(120% 80% at 50% 0%, #3A1220 0%, #1B080E 45%, #0A0406 100%)' }}
      >
        <div className="gift-stars pointer-events-none absolute inset-0" />
        <p className="relative font-serifEn text-[11px] uppercase tracking-[0.45em] text-[#D8B978]/70">a gift for</p>
        <h1 className="relative mt-3 font-serifAr text-[44px] leading-tight text-[#F6EBD6] sm:text-[58px]">{recipient}</h1>
        <p className="relative mt-3 font-serifAr text-[13px] text-[#E3C9A0]/60">من {buyer}</p>

        <button
          type="button"
          onClick={() => setOpened(true)}
          className="group relative mt-14 block"
          aria-label="افتح الهدية"
        >
          <span className="relative block h-[152px] w-[236px]">
            <span className="absolute inset-0 rounded-md bg-gradient-to-b from-[#F3E4C8] to-[#E2CCA2] shadow-[0_34px_70px_-32px_rgba(0,0,0,0.95)] ring-1 ring-[#C9A961]/45" />
            <span
              className="absolute inset-0 rounded-md opacity-70"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, transparent 49.5%, rgba(150,110,50,0.35) 50%, transparent 50.5%), linear-gradient(225deg, transparent 49.5%, rgba(150,110,50,0.35) 50%, transparent 50.5%)',
              }}
            />
            <span
              className="absolute inset-x-0 top-0 h-[92px] origin-top rounded-t-md bg-gradient-to-b from-[#FBF1DC] to-[#E8D3AC] shadow-[0_10px_18px_-10px_rgba(90,60,20,0.65)] transition-transform duration-700 group-hover:[transform:rotateX(32deg)]"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
            />
            <span className="absolute left-1/2 top-[74px] grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-b from-[#D2A54B] to-[#8F6618] shadow-[0_2px_6px_rgba(60,35,0,0.5)] ring-1 ring-[#F3D79A]/40">
              <span className="font-serifEn text-[14px] text-[#3A2A10]">♥</span>
            </span>
          </span>
        </button>

        <p className="relative mt-10 animate-pulse font-serifAr text-[13px] tracking-wide text-[#E0B04A]/70">اضغط لتفتح</p>
      </div>

      {/* ── letter ───────────────────────────────── */}
      <section className={`relative px-5 pb-10 pt-24 transition-opacity duration-1000 sm:pt-32 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-[560px]">
          <div className="paper px-7 py-9 sm:px-11 sm:py-12">
            <p className="caret font-serifAr text-[26px] text-[#3A2C1E]">{recipient}</p>
            <div className="mt-6 space-y-[12px]">
              {lines.map((l, i) => (
                <p
                  key={i}
                  className="line-in font-serifAr text-[17px] leading-[44px] text-[#3B2F22]"
                  style={{ animationDelay: `${opened ? 0.6 + i * 0.85 : 5}s` }}
                >
                  {l}
                </p>
              ))}
            </div>
            <p
              className="line-in mt-8 text-left font-serifAr text-[22px] text-[#5A4326]"
              style={{ animationDelay: `${opened ? 0.6 + lines.length * 0.85 : 8}s`, transform: 'rotate(-2.5deg)' }}
            >
              {buyer}
            </p>
          </div>
        </div>
      </section>

      {/* ── polaroids ────────────────────────────── */}
      {photos.length > 0 && (
        <section className={`relative py-16 transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative mx-auto max-w-3xl">
            <div className="string-line mx-10" />
            <div className="mx-10 flex justify-between">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="bulb -mt-[3px]" style={{ animationDelay: `${i * 260}ms` }} />
              ))}
            </div>

            <div
              ref={scroller}
              className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[18%] pb-6 sm:px-[32%]"
            >
              {photos.map((p, i) => (
                <figure
                  key={p.url}
                  className="polaroid shrink-0 snap-center"
                  style={{ transform: `rotate(${i % 2 === 0 ? -2.4 : 2.1}deg)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="h-[320px] w-[250px] object-cover" loading={i < 2 ? 'eager' : 'lazy'} />
                  <figcaption className="mt-3 text-center font-serifEn text-[13px] italic tracking-wide text-[#5A4A36]">
                    {p.month}
                  </figcaption>
                </figure>
              ))}
            </div>

            {photos.length > 1 && (
              <div className="mt-2 flex items-center justify-center gap-6">
                <button type="button" onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#E0B04A]/30 text-[#E0B04A]/80 transition-colors hover:border-[#E0B04A]/70 hover:text-[#F0CD86]" aria-label="السابق">
                  ›
                </button>
                <span className="font-serifEn text-[12px] tracking-[0.3em] text-[#D8B978]/60">
                  {index + 1} / {photos.length}
                </span>
                <button type="button" onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full border border-[#E0B04A]/30 text-[#E0B04A]/80 transition-colors hover:border-[#E0B04A]/70 hover:text-[#F0CD86]" aria-label="التالي">
                  ‹
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── the question ─────────────────────────── */}
      <section className={`relative px-6 pb-24 pt-6 text-center transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-md">
          <div className="mx-auto mb-10 h-px w-16 bg-gradient-to-l from-transparent via-[#E0B04A]/40 to-transparent" />
          <p className="font-serifAr text-[26px] leading-relaxed text-[#F6EBD6] sm:text-[30px]">يلا نكمل ٢٠٢٧ سوا؟</p>

          <div className="relative mt-10 flex min-h-[120px] flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setDodges(6)}
              className="rounded-full border border-[#E0B04A]/35 px-7 py-3 font-serifAr text-[15px] text-[#EBCF9E]/80 transition-colors hover:border-[#E0B04A]/70"
            >
              آه، أكيد
            </button>

            <button
              type="button"
              onMouseEnter={dodge}
              onClick={dodge}
              style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
              className={`rounded-full px-8 py-3 font-serifAr text-[15px] text-[#2A1A0E] shadow-[0_18px_40px_-18px_rgba(224,176,74,0.7)] transition-transform duration-500 ${
                surrendered ? 'opacity-70' : ''
              }`}
            >
              <span style={{ backgroundImage: 'linear-gradient(180deg,#F3D79A,#D8A63F)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                {surrendered ? 'خلاص… مفيش فايدة 🤍' : 'هفكر'}
              </span>
            </button>
          </div>

          {line && !surrendered && <p className="mt-3 font-serifAr text-[13.5px] text-[#E0B04A]/75">{line}</p>}

          {surrendered && (
            <p className="mt-4 font-serifAr text-[14px] leading-relaxed text-[#EBCF9E]/80">
              خد كل الوقت اللي تحبه… أنا مستني 🤍
            </p>
          )}
        </div>
      </section>

      {/* ── end ──────────────────────────────────── */}
      <section className={`relative px-6 pb-20 transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-sm text-center">
          <div className="mx-auto mb-10 h-px w-16 bg-gradient-to-l from-transparent via-[#E0B04A]/30 to-transparent" />
          <a href="/order" className="inline-block font-serifAr text-[13.5px] tracking-wide text-[#E0B04A]/70 underline-offset-8 transition-colors hover:text-[#F0CD86] hover:underline">
            اعمل هدية زي دي
          </a>
        </div>
      </section>

      {/* ── music ────────────────────────────────── */}
      {audioUrl && (
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={playing ? 'وقّف الموسيقى' : 'شغّل الموسيقى'}
          className="fixed bottom-5 left-5 z-30 grid h-11 w-11 place-items-center rounded-full border border-[#E0B04A]/35 bg-[#1A0A0F]/80 text-[#E0B04A] backdrop-blur transition-colors hover:border-[#E0B04A]/70"
          title={`${songTitle} — ${songArtist}`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            {playing ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <path d="M8 5v14l11-7z" />}
          </svg>
          <span
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ boxShadow: `0 0 0 1.5px rgba(224,176,74,${0.15 + progress * 0.6})` }}
          />
        </button>
      )}
    </div>
  );
}
