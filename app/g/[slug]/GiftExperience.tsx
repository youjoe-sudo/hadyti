'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import VintagePlayer from '@/components/VintagePlayer';
import GiftVideo from '@/components/GiftVideo';
import Heart from '@/components/Heart';
import LilyBouquet from '@/components/LilyBouquet';
import Fireworks from '@/components/Fireworks';
import RoseDraw from '@/components/RoseDraw';
import LoveBurst from '@/components/LoveBurst';

import { OCCASION_COPY, type Occasion } from '@/lib/occasion';

type Photo = { url: string; month: string; kind?: 'image' | 'video' };

type Props = {
  theme: { top: string; mid: string; deep: string; accent: string; accentSoft: string; text: string; paper: string; paperText: string };
  fontCls: string;
  cover: string;
  occasion: Occasion;
  library: { title: string; artist: string; audio: string | null }[];
  recipient: string;
  buyer: string;
  message: string;
  photos: Photo[];
  songTitle: string;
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

export default function GiftExperience({ theme, fontCls, cover, occasion, library, recipient, buyer, message, photos, songTitle, audioUrl }: Props) {
  const [phase, setPhase] = useState<Phase>('closed');
  const [dodges, setDodges] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [line, setLine] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [love, setLove] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const copy = OCCASION_COPY[occasion];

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


  function openGift() {
    if (phase !== 'closed') return;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms * speed));
    setPhase('flap');
    at(820, () => setPhase('slide'));
    at(1750, () => setPhase('grow'));
    at(2900, () => setPhase('unfold'));
    at(3350, () => setPhase('open'));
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

      {/* ── birthday, top of the page ─────────────── */}
      <section className="relative overflow-hidden px-6 pb-10 pt-12 text-center">
        <Fireworks />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_30%,rgba(224,176,74,0.10),transparent_70%)]" />
        <div className="relative">
          <p className="mb-3 font-marcellus text-[10px] uppercase tracking-[0.45em] text-[var(--g-accent)]/70">{copy.kicker}</p>
          <h2 className="font-katibeh text-[54px] leading-[1.05] text-[#F9EEDC] drop-shadow-[0_4px_24px_rgba(224,176,74,0.35)] sm:text-[72px]">
            {copy.title}
          </h2>
          <p className={`mt-2 ${fontCls} text-[22px] text-[var(--g-text)]/85`}>{recipient}</p>
          <p className="mt-1 font-serifAr text-[13px] text-[var(--g-accent)]/70">{copy.line}</p>
          <button
            type="button"
            onClick={() => document.getElementById('gift-envelope')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="mt-7 rounded-full border border-[var(--g-accent)]/40 bg-[var(--g-accent)]/10 px-7 py-2.5 font-kufi text-[13px] text-[var(--g-accent)] backdrop-blur-sm transition hover:bg-[var(--g-accent)]/20"
          >
            افتح الهدية ↓
          </button>
        </div>
      </section>

      {/* ── music ────────────────────────────────── */}
      {opened && audioUrl && (
        <section className="relative px-4 pb-6 pt-2">
          <VintagePlayer src={audioUrl} title={songTitle} autoPlay={false} inline />
        </section>
      )}

      {/* ── envelope: flap opens, letter slides out, grows, unfolds ── */}
      <div
        id="gift-envelope"
        className={`relative z-20 flex flex-col items-center justify-center overflow-hidden px-6 transition-all duration-[900ms] ${
          phase === 'open' ? 'pointer-events-none max-h-0 py-0 opacity-0' : 'max-h-[560px] py-10 opacity-100'
        }`}
        style={{ background: 'radial-gradient(120% 80% at 50% 50%, var(--g-top) 0%, var(--g-mid) 55%, var(--g-deep) 100%)' }}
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

          {/* envelope — cover style picked by the buyer */}
          <span className="relative block h-[164px] w-[248px]">
            <span
              className="absolute inset-0 rounded-[5px]"
              style={{
                background:
                  cover === 'wax'
                    ? `linear-gradient(180deg, ${theme.top} 0%, ${theme.mid} 55%, ${theme.deep} 100%)`
                    : cover === 'night'
                    ? 'linear-gradient(180deg,#14203C 0%,#080C16 100%)'
                    : cover === 'ribbon'
                    ? 'linear-gradient(180deg,#F8ECD3 0%,#E4CCA1 100%)'
                    : 'linear-gradient(180deg,#F3E4C8 0%,#DFC79A 100%)',
                boxShadow: '0 34px 70px -32px rgba(0,0,0,0.95), inset 0 0 0 1px rgba(201,169,97,0.45)',
              }}
            />
            <span
              className="absolute inset-0 rounded-[5px] opacity-80"
              style={{
                backgroundImage:
                  cover === 'night'
                    ? 'radial-gradient(1.6px 1.6px at 18% 24%, rgba(232,199,120,0.9), transparent), radial-gradient(1.4px 1.4px at 62% 16%, rgba(232,199,120,0.7), transparent), radial-gradient(1.6px 1.6px at 84% 48%, rgba(232,199,120,0.8), transparent), radial-gradient(1.3px 1.3px at 34% 70%, rgba(232,199,120,0.65), transparent), radial-gradient(1.5px 1.5px at 72% 84%, rgba(232,199,120,0.55), transparent), radial-gradient(1.3px 1.3px at 12% 90%, rgba(232,199,120,0.5), transparent)'
                    : cover === 'wax'
                    ? 'radial-gradient(120% 90% at 50% 0%, rgba(232,199,120,0.16), transparent 60%)'
                    : 'linear-gradient(135deg, transparent 49.5%, rgba(150,110,50,0.3) 50%, transparent 50.5%), linear-gradient(225deg, transparent 49.5%, rgba(150,110,50,0.3) 50%, transparent 50.5%)',
              }}
            />
            {cover === 'ribbon' && (
              <span
                className="absolute inset-y-0 left-1/2 z-[3] w-[26px] -translate-x-1/2"
                style={{ background: 'linear-gradient(90deg,#C79B3C,#F0D89A 45%,#C79B3C)', boxShadow: '0 0 10px rgba(120,85,20,0.3)' }}
              />
            )}
            {/* flap */}
            <span
              className="absolute inset-x-0 top-0 h-[104px] origin-top rounded-t-[5px] transition-transform duration-[820ms]"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                transform: phase === 'closed' ? 'rotateX(0deg)' : 'rotateX(-176deg)',
                transitionTimingFunction: 'cubic-bezier(0.3, 0.9, 0.3, 1)',
                zIndex: 5,
                background:
                  cover === 'wax'
                    ? `linear-gradient(180deg, ${theme.top}, ${theme.mid})`
                    : cover === 'night'
                    ? 'linear-gradient(180deg,#1A2848,#0B1222)'
                    : cover === 'ribbon'
                    ? 'linear-gradient(180deg,#FCF4E2,#EBD7AF)'
                    : 'linear-gradient(180deg,#FCF3DF,#E6D0A6)',
                boxShadow: '0 10px 18px -10px rgba(0,0,0,0.6)',
              }}
            />
            {cover === 'ribbon' ? (
              <>
                <span className="absolute left-1/2 top-[74px] z-[6] h-6 w-6 -translate-x-1/2 -translate-x-3 -rotate-12 rounded-full" style={{ background: 'linear-gradient(180deg,#F3D79A,#C08C24)', boxShadow: '0 2px 5px rgba(60,35,0,0.4)' }} />
                <span className="absolute left-1/2 top-[74px] z-[6] h-6 w-6 -translate-x-1/2 translate-x-3 rotate-12 rounded-full" style={{ background: 'linear-gradient(180deg,#F3D79A,#C08C24)', boxShadow: '0 2px 5px rgba(60,35,0,0.4)' }} />
              </>
            ) : (
              <span
                className="absolute left-1/2 top-[84px] z-[6] grid place-items-center rounded-full"
                style={{
                  height: cover === 'wax' ? 54 : 44,
                  width: cover === 'wax' ? 54 : 44,
                  marginLeft: cover === 'wax' ? -27 : -22,
                  background:
                    cover === 'wax'
                      ? 'radial-gradient(circle at 35% 30%, #A81E2E, #6C0F1B 72%)'
                      : 'linear-gradient(180deg,#E8C778,#A9791C)',
                  boxShadow: '0 3px 9px rgba(20,10,0,0.55), inset 0 0 0 2px rgba(243,215,154,0.35)',
                }}
              >
                <span className="font-serifEn text-[15px]" style={{ color: cover === 'wax' ? '#F3D79A' : '#3A2A10' }}>
                  {cover === 'night' ? '✦' : '♥'}
                </span>
              </span>
            )}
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
      <section className={`relative px-5 pb-10 pt-8 transition-opacity duration-700 sm:pt-10 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mx-auto max-w-[560px]">
          <div className={`paper px-7 pb-9 pt-[44px] sm:px-11 sm:pb-12 sm:pt-[44px] ${opened ? 'unfold-in' : ''}`} style={{ backgroundColor: 'var(--g-paper)' }}>
            <p className={`${fontCls} text-[28px] leading-[44px] text-[var(--g-paper-text)]`}>{recipient}</p>
            <div className="space-y-0">
              {lines.map((l, i) => (
                <p
                  key={i}
                  className={`write-in ${fontCls} text-[18px] leading-[44px] text-[var(--g-paper-text)]`}
                  style={{ animationDelay: `${opened ? 1.5 + i * 0.95 : 0}s`, animationFillMode: 'forwards' }}
                >
                  {l}
                </p>
              ))}
            </div>
            <p
              className={`write-in mt-1 mr-1 text-left ${fontCls} text-[26px] leading-[44px] text-[var(--g-paper-text)]`}
              style={{
                animationDelay: `${opened ? 1.5 + lines.length * 0.95 : 0}s`,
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
              {photos.map((p, i) =>
                p.kind === 'video' ? (
                  <GiftVideo key={p.url} src={p.url} caption={p.month} />
                ) : (
                  <figure key={p.url} className="polaroid shrink-0 snap-center" style={{ transform: `rotate(${i % 2 === 0 ? -2.4 : 2.1}deg)` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" className="h-[320px] w-[250px] object-cover" loading={i < 2 ? 'eager' : 'lazy'} />
                    <figcaption className="mt-3 text-center font-playfair text-[14px] italic text-[#5A4A36]">{p.month}</figcaption>
                  </figure>
                )
              )}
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

      {/* ── lilies ───────────────────────────────── */}
      <section className={`relative px-4 pb-0 pt-2 transition-opacity duration-1000 ${opened ? 'opacity-100' : 'opacity-0'}`}>
        <LilyBouquet />
      </section>

      {/* ── rose, drawn live in front of them ────── */}
      {opened && (
        <section className="relative px-6 pb-4 pt-10 text-center">
          <RoseDraw />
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
              onClick={() => setLove(true)}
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

      {love && <LoveBurst name={recipient} fontCls={fontCls} onClose={() => setLove(false)} />}

    </div>
  );
}
