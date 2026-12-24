'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Heart from '@/components/Heart';

type Photo = { url: string; month: string; kind?: 'image' | 'video' };

type Props = {
  theme: { top: string; mid: string; deep: string; accent: string; accentSoft: string; text: string; paper: string; paperText: string };
  fontCls: string;
  recipient: string;
  buyer: string;
  message: string;
  photos: Photo[];
  songTitle: string;
  songArtist: string;
  audioUrl: string | null;
};

type Phase = 'closed' | 'flap' | 'slide' | 'grow' | 'unfold' | 'open';

const DODGES = [
  'لسه بتفكر؟',
  'خد وقتك…',
  'مش مستعجل عليك',
  'بس أنا هنا',
  'الزرار ده عنده مزاج',
  'جرّب تاني بعد شوية',
];

export default function GiftExperience({ theme, fontCls, recipient, buyer, message, photos, songTitle, songArtist, audioUrl }: Props) {
  const [phase, setPhase] = useState<Phase>('closed');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dodges, setDodges] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [line, setLine] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ?slow=1 stretches the opening animation, for filming the promo
  const speed = useMemo(() => {
    if (typeof window === 'undefined') return 1;
    return new URLSearchParams(window.location.search).get('slow') ? 2.4 : 1;
  }, []);

  const opened = phase === 'open';
  const outOfEnvelope = phase === 'slide' || phase === 'grow' || phase === 'unfold' || phase === 'open';

  const lines = useMemo(() => {
    const all = message.split('\n').map((l) => l.trim()).filter(Boolean);
    if (all.length > 1 && all[0].replace(/[،,:]+$/, '') === recipient) return all.slice(1);
    return all;
  }, [message, recipient]);

  const surrendered = dodges >= 6;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!opened || !audioUrl) return;
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.8;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [opened, audioUrl]);

  function openGift() {
    if (phase !== 'closed') return;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms * speed));
    setPhase('flap');
    at(820, () => setPhase('slide'));
    at(1750, () => setPhase('grow'));
    at(2900, () => setPhase('unfold'));
    at(3350, () => setPhase('open'));
  }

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
    <div
      className="gift-bg relative min-h-screen overflow-x-hidden"
      style={
        {
          '--g-top': theme.top,
          '--g-mid': theme.mid,
          '--g-deep': theme.deep,
          '--g-accent': theme.accent,
          '--g-accent-soft': theme.accentSoft,
          '--g-text': theme.text,
          '--g-paper': theme.paper,
          '--g-paper-text': theme.paperText,
        } as React.CSSProperties
      }
    >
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

      {/* ── envelope: flap opens, letter slides out, grows, unfolds ── */}
      <div
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden px-6 transition-all duration-[900ms] ${
          phase === 'unfold' || phase === 'open' ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        style={{ background: 'radial-gradient(120% 80% at 50% 0%, var(--g-top) 0%, var(--g-mid) 45%, var(--g-deep) 100%)' }}
      >
        <div className="gift-stars pointer-events-none absolute inset-0" />

        <div className={`relative transition-opacity duration-500 ${outOfEnvelope ? 'opacity-0' : 'opacity-100'}`}>
          <p className="text-center font-marcellus text-[11px] uppercase tracking-[0.45em] text-[#D8B978]/70">a gift for</p>
          <h1 className={`mt-3 text-center ${fontCls} text-[46px] leading-[1.35] text-[var(--g-text)] sm:text-[62px]`}>{recipient}</h1>
        </div>

        <button
          type="button"
          onClick={openGift}
          aria-label="افتح الهدية"
          className={`relative mt-12 block transition-all duration-[900ms] ${
            phase === 'grow' || phase === 'unfold' || phase === 'open' ? 'scale-90 opacity-0' : 'opacity-100'
          }`}
          style={{ perspective: '1400px' }}
        >
          {/* letter that comes out */}
          <span
            className={`absolute left-1/2 top-1/2 z-[2] block h-[150px] w-[220px] -translate-x-1/2 rounded-[3px] bg-[#FBF3E2] shadow-[0_20px_40px_-18px_rgba(0,0,0,0.8)] transition-all duration-[1000ms] ${
              phase === 'closed' || phase === 'flap'
                ? 'translate-y-[6px] scale-[0.94] opacity-0'
                : phase === 'slide'
                ? '-translate-y-[118px] scale-100 opacity-100'
                : 'translate-y-[-40vh] scale-[3.2] opacity-0'
            }`}
            style={{
              transitionTimingFunction: 'cubic-bezier(0.22, 0.8, 0.24, 1)',
              backgroundImage:
                'repeating-linear-gradient(180deg, transparent 0 17px, rgba(120,100,70,0.22) 17px 18px)',
            }}
          />

          {/* envelope */}
          <span className="relative block h-[164px] w-[248px]">
            <span className="absolute inset-0 rounded-[5px] bg-gradient-to-b from-[#F3E4C8] to-[#DFC79A] shadow-[0_34px_70px_-32px_rgba(0,0,0,0.95)] ring-1 ring-[#C9A961]/45" />
            <span
              className="absolute inset-0 rounded-[5px] opacity-70"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, transparent 49.5%, rgba(150,110,50,0.3) 50%, transparent 50.5%), linear-gradient(225deg, transparent 49.5%, rgba(150,110,50,0.3) 50%, transparent 50.5%)',
              }}
            />
            {/* flap */}
            <span
              className="absolute inset-x-0 top-0 h-[104px] origin-top rounded-t-[5px] bg-gradient-to-b from-[#FCF3DF] to-[#E6D0A6] shadow-[0_10px_18px_-10px_rgba(90,60,20,0.65)] transition-transform duration-[820ms]"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: phase === 'closed' ? 'rotateX(0deg)' : 'rotateX(-176deg)',
                transitionTimingFunction: 'cubic-bezier(0.3, 0.9, 0.3, 1)',
                zIndex: 5,
              }}
            />
            <span className="absolute left-1/2 top-[86px] z-[4] grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-b from-[#D2A54B] to-[#8F6618] shadow-[0_2px_6px_rgba(60,35,0,0.5)] ring-1 ring-[#F3D79A]/40">
              <span className="font-serifEn text-[15px] text-[#3A2A10]">♥</span>
            </span>
          </span>
        </button>

        <p
          className={`mt-10 font-kufi text-[13px] text-[var(--g-accent)]/70 transition-opacity duration-500 ${
            phase === 'closed' ? 'animate-pulse opacity-100' : 'opacity-0'
          }`}
        >
          اضغط لتفتح
        </p>
      </div>

      {/* ── letter ───────────────────────────────── */}
      <section className={`relative px-5 pb-10 pt-24 transition-opacity duration-700 sm:pt-32 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-[560px]">
          <div className={`paper px-7 pb-9 pt-[44px] sm:px-11 sm:pb-12 sm:pt-[44px] ${opened ? 'unfold-in' : ''}`} style={{ backgroundColor: 'var(--g-paper)' }}>
            <p className={`${fontCls} text-[28px] leading-[44px] text-[var(--g-paper-text)]`}>{recipient}</p>
            <div className="space-y-0">
              {lines.map((l, i) => (
                <p
                  key={i}
                  className={`write-in ${fontCls} text-[18px] leading-[44px] text-[var(--g-paper-text)]`}
                  style={{ animationDelay: `${opened ? 1.1 + i * 1.15 : 0}s`, animationFillMode: 'forwards' }}
                >
                  {l}
                </p>
              ))}
            </div>
            <p
              className={`write-in mt-1 mr-1 text-left ${fontCls} text-[26px] leading-[44px] text-[var(--g-paper-text)]`}
              style={{
                animationDelay: `${opened ? 1.1 + lines.length * 1.15 : 0}s`,
                transform: 'rotate(-3deg)',
                animationFillMode: 'forwards',
              }}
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

            <div ref={scroller} className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[18%] pb-6 sm:px-[32%]">
              {photos.map((p, i) => (
                <figure key={p.url} className="polaroid shrink-0 snap-center" style={{ transform: `rotate(${i % 2 === 0 ? -2.4 : 2.1}deg)` }}>
                  {p.kind === 'video' ? (
                    <video
                      src={p.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-[320px] w-[250px] bg-black object-cover"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={p.url} alt="" className="h-[320px] w-[250px] object-cover" loading={i < 2 ? 'eager' : 'lazy'} />
                  )}
                  <figcaption className="mt-3 text-center font-playfair text-[14px] italic text-[#5A4A36]">{p.month}</figcaption>
                </figure>
              ))}
            </div>

            {photos.length > 1 && (
              <div className="mt-2 flex items-center justify-center gap-6">
                <button type="button" onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--g-accent)]/30 text-[var(--g-accent)]/80 transition-colors hover:border-[var(--g-accent)]/70 hover:text-[var(--g-accent-soft)]" aria-label="السابق">
                  ›
                </button>
                <span className="font-marcellus text-[12px] tracking-[0.3em] text-[#D8B978]/60">
                  {index + 1} / {photos.length}
                </span>
                <button type="button" onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--g-accent)]/30 text-[var(--g-accent)]/80 transition-colors hover:border-[var(--g-accent)]/70 hover:text-[var(--g-accent-soft)]" aria-label="التالي">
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
          <div className="mx-auto mb-10 h-px w-16" style={{ backgroundImage: 'linear-gradient(to left, transparent, var(--g-accent), transparent)' }} />
          <p className="font-kufi text-[26px] leading-relaxed text-[var(--g-text)] sm:text-[31px]">يلا نكمل ٢٠٢٧ سوا؟</p>

          <div className="relative mt-10 flex min-h-[120px] flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setDodges(6)}
              className="rounded-full border border-[var(--g-accent)]/35 px-7 py-3 font-kufi text-[15px] text-[var(--g-accent-soft)]/80 transition-colors hover:border-[var(--g-accent)]/70"
            >
              آه، أكيد
            </button>

            <button
              type="button"
              onMouseEnter={dodge}
              onClick={dodge}
              style={{ transform: surrendered ? 'none' : `translate(${offset.x}px, ${offset.y}px)`, backgroundImage: 'linear-gradient(180deg,#F3D79A,#D8A63F)' }}
              className={`whitespace-nowrap rounded-full px-9 py-3 font-lalezar text-[17px] text-[#2A1A0E] shadow-[0_18px_40px_-16px_rgba(224,176,74,0.65)] transition-transform duration-500 ${
                surrendered ? 'opacity-75' : ''
              }`}
            >
              {surrendered ? <>خلاص… مفيش فايدة <Heart /></> : 'هفكر'}
            </button>
          </div>

          {line && !surrendered && <p className="mt-3 font-kufi text-[13.5px] text-[var(--g-accent)]/75">{line}</p>}

          {surrendered && <p className="mt-4 font-quran text-[15px] leading-relaxed text-[var(--g-accent-soft)]/80">خد كل الوقت اللي تحبه… أنا مستني <Heart /></p>}
        </div>
      </section>

      {/* ── end ──────────────────────────────────── */}
      <section className={`relative px-6 pb-20 transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-sm text-center">
          <div className="mx-auto mb-10 h-px w-16 bg-gradient-to-l from-transparent via-[var(--g-accent)]/30 to-transparent" />
          <a href="/order" className="inline-block font-lalezar text-[15px] text-[var(--g-accent)] opacity-80 underline-offset-8 transition-opacity hover:opacity-100 hover:underline">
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
          className="fixed bottom-5 left-5 z-30 grid h-11 w-11 place-items-center rounded-full border border-[var(--g-accent)]/35 bg-[#1A0A0F]/80 text-[var(--g-accent)] backdrop-blur transition-colors hover:border-[var(--g-accent)]/70"
          title={`${songTitle} — ${songArtist}`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            {playing ? (
              <>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </>
            ) : (
              <path d="M8 5v14l11-7z" />
            )}
          </svg>
          <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `0 0 0 1.5px rgba(224,176,74,${0.15 + progress * 0.6})` }} />
        </button>
      )}
    </div>
  );
}
