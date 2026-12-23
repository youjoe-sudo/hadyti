'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  recipient: string;
  buyer: string;
  message: string;
  photos: string[];
  songTitle: string;
  songArtist: string;
  audioUrl: string | null;
  openAtLabel: string;
};

const JOKES = [
  'لأ مش دلوقتي 😅',
  'الزرار ده واخد أجازة',
  'معلش… جرّب تاني',
  'هو انت لسه بتفكر؟',
  'الأزرار ليها مزاج برضه',
  'خلاص بقى، قول آه 🤍',
];

export default function GiftExperience({ recipient, buyer, message, photos, songTitle, songArtist, audioUrl, openAtLabel }: Props) {
  const [opened, setOpened] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [dodges, setDodges] = useState(0);
  const [joke, setJoke] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [surrendered, setSurrendered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!opened) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.85;
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [opened]);

  function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  function dodge() {
    if (surrendered) return;
    const next = dodges + 1;
    setDodges(next);
    setJoke(JOKES[(next - 1) % JOKES.length]);
    setOffset({
      x: Math.round((Math.random() - 0.5) * 150),
      y: Math.round((Math.random() - 0.5) * 90),
    });
    if (next >= 5) setSurrendered(true);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          onTimeUpdate={(e) => {
            const a = e.currentTarget;
            if (a.duration) setProgress((a.currentTime / a.duration) * 100);
          }}
        />
      )}

      {/* cover */}
      <div
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center transition-all duration-1000 ${
          opened ? 'pointer-events-none -translate-y-full opacity-0' : 'opacity-100'
        }`}
        style={{ background: 'radial-gradient(60% 50% at 50% 40%, #16203400 0%, #0C121E 70%), #0C121E' }}
      >
        <div className="glow-gold pointer-events-none absolute inset-0" />
        <p className="relative text-[12px] tracking-[0.25em] text-gold/70">هدية من {buyer}</p>
        <h1 className="relative mt-4 font-display text-[40px] font-semibold leading-tight text-cream sm:text-[56px]">
          لـ {recipient}
        </h1>
        <p className="relative mt-4 max-w-xs text-[13px] leading-relaxed text-cream/40">
          وصلت في وقتها. اضغط عشان تفتح.
        </p>
        <button
          type="button"
          onClick={() => setOpened(true)}
          className="btn-gold relative mt-10 animate-pulseGold"
        >
          افتح الهدية
        </button>
        <p className="relative mt-6 text-[11px] text-cream/20">{openAtLabel}</p>
      </div>

      {/* content */}
      <div className={`transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="container-x max-w-xl py-16">
          <div className="text-center">
            <p className="text-[11.5px] tracking-[0.22em] text-gold/60">من {buyer}</p>
            <h2 className="mt-3 font-display text-[32px] font-semibold text-cream">{recipient}</h2>
          </div>

          {/* letter */}
          <div className="relative mt-10 overflow-hidden rounded-[26px] bg-cream p-7 text-navy shadow-card sm:p-9">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-gold/70 to-transparent" />
            <p className="whitespace-pre-wrap text-[16px] leading-[2.1] text-navy/85 sm:text-[17px]">{message}</p>
            <p className="mt-6 text-left text-[12.5px] text-navy/40">— {buyer}</p>
          </div>

          {/* photos */}
          {photos.length > 0 && (
            <div className="mt-8">
              <div className={`grid gap-2.5 ${photos.length === 1 ? 'grid-cols-1' : photos.length === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
                {photos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setLightbox(i)}
                    className={`group relative overflow-hidden rounded-2xl border border-white/10 ${
                      photos.length === 3 && i === 0 ? 'col-span-2 row-span-2 aspect-square sm:col-span-2' : 'aspect-square'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* song */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-navy-soft/50 p-4">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={toggleAudio}
                disabled={!audioUrl}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-navy transition-transform hover:scale-105 disabled:opacity-40"
                aria-label={playing ? 'وقّف' : 'شغّل'}
              >
                {playing ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-cream">{songTitle}</p>
                <p className="text-[11.5px] text-cream/40">{songArtist}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gold/70 transition-[width] duration-300" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>
            {!audioUrl && (
              <p className="mt-2 text-[11px] text-cream/25">الأغنية هتتضاف قريب.</p>
            )}
          </div>

          {/* the question */}
          <div className="mt-12 rounded-[26px] border border-gold/25 bg-gradient-to-b from-gold/[0.08] to-transparent p-7 text-center">
            <p className="font-display text-[20px] font-semibold leading-relaxed text-cream sm:text-[23px]">
              يلا نكمل ٢٠٢٧ سوا؟
            </p>

            <div className="relative mt-7 flex min-h-[86px] flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSurrendered(true)}
                className="rounded-full border border-white/15 px-7 py-3 text-[14px] text-cream/60 transition-colors hover:border-white/30 hover:text-cream"
              >
                لسه مش متأكد
              </button>

              <button
                type="button"
                onClick={dodge}
                style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
                className={`rounded-full px-8 py-3 text-[14.5px] font-semibold text-navy shadow-gold transition-transform duration-300 ${
                  surrendered ? 'opacity-60' : ''
                }`}
                style={{ backgroundImage: 'linear-gradient(180deg,#F0CD86 0%,#E0B04A 45%,#CF9A34 100%)' }}
                // eslint-disable-next-line react/no-unknown-property
              >
                {surrendered ? 'خلاص مفيش فايدة 🤍' : 'أكيد'}
              </button>
            </div>

            {joke && !surrendered && <p className="mt-3 text-[12.5px] text-gold-light/80">{joke}</p>}

            {surrendered && (
              <div className="mt-4">
                <p className="text-[14px] text-cream/70">طيب… ٢٠٢٧ سوا 🤍</p>
                <div className="pointer-events-none mt-4 flex justify-center gap-2 text-[16px]">
                  {['🤍', '✨', '🤍', '✨', '🤍'].map((h, i) => (
                    <span key={i} className="animate-floaty" style={{ animationDelay: `${i * 160}ms` }}>{h}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="mt-10 text-center text-[11px] tracking-[0.2em] text-cream/20">HADYTI · هديتي</p>
        </div>
      </div>

      {/* lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 p-4 backdrop-blur"
          onClick={() => setLightbox(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[lightbox]} alt="" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}
    </div>
  );
}
