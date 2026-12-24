'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  title: string;
  artist: string;
  autoPlay: boolean;
};

function clock(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '٠:٠٠';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VintagePlayer({ src, title, artist, autoPlay }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const a = audio.current;
    if (!a || !autoPlay) return;
    a.volume = 0.8;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, [autoPlay]);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else {
      a.pause();
      setPlaying(false);
    }
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const a = audio.current;
    if (!a || !a.duration) return;
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, 1 - (e.clientX - box.left) / box.width));
    a.currentTime = ratio * a.duration;
    setProgress(ratio);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-4 sm:justify-start sm:px-6 sm:pb-6">
      <audio
        ref={audio}
        src={src}
        loop
        preload="metadata"
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration) {
            setProgress(a.currentTime / a.duration);
            if (!duration) setDuration(a.duration);
          }
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />

      <div
        className="pointer-events-auto relative overflow-hidden rounded-2xl border border-[var(--g-accent)]/25 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-500"
        style={{
          background:
            'linear-gradient(160deg, rgba(58,18,32,0.94) 0%, rgba(20,8,12,0.96) 55%, rgba(10,4,6,0.97) 100%)',
          width: collapsed ? 64 : undefined,
        }}
      >
        {/* warm glow behind the dial */}
        <span
          className="pointer-events-none absolute -left-10 -top-12 h-32 w-32 rounded-full blur-3xl"
          style={{ background: 'var(--g-accent)', opacity: 0.14 }}
        />

        <div className="relative flex items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
          {/* spinning record */}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'وقّف الموسيقى' : 'شغّل الموسيقى'}
            className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full outline-none"
          >
            <span
              className={`absolute inset-0 rounded-full ${playing ? 'record-spin' : ''}`}
              style={{
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #1a0f12 0 1.5px, #2b181d 1.5px 3px, #120a0c 3px 4.5px)',
                boxShadow: 'inset 0 0 0 1px rgba(224,176,74,0.25)',
              }}
            />
            <span
              className="relative grid h-4 w-4 place-items-center rounded-full"
              style={{ background: 'linear-gradient(180deg,#F3D79A,#C79A3E)' }}
            >
              <span className="h-1 w-1 rounded-full bg-[#2A1A0E]/70" />
            </span>
            {!playing && (
              <span className="absolute inset-0 grid place-items-center rounded-full bg-black/35">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="var(--g-accent)">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            )}
          </button>

          {!collapsed && (
            <div className="min-w-0 flex-1 sm:w-[240px]">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate font-kufi text-[12px] text-[var(--g-text)]/85">{title}</p>
                <span className="num shrink-0 text-[10.5px] text-[var(--g-accent)]/60">{clock(progress * duration)}</span>
              </div>
              <p className="truncate font-kufi text-[10.5px] text-[var(--g-text)]/40">{artist}</p>

              {/* dial: groove line with a moving needle */}
              <div
                onClick={seek}
                className="relative mt-2 h-3 cursor-pointer"
                role="slider"
                aria-label="موضع الأغنية"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                tabIndex={0}
              >
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--g-accent)]/20" />
                <span
                  className="absolute top-1/2 h-px -translate-y-1/2 bg-[var(--g-accent)]/70"
                  style={{ right: 0, width: `${progress * 100}%` }}
                />
                <span
                  className="absolute top-1/2 h-2.5 w-[2px] -translate-y-1/2 rounded-full bg-[var(--g-accent)] shadow-[0_0_8px_rgba(224,176,74,0.8)]"
                  style={{ right: `calc(${progress * 100}% - 1px)` }}
                />
              </div>
            </div>
          )}

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="صغّر المشغّل"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--g-accent)]/20 text-[var(--g-accent)]/50 transition-colors hover:text-[var(--g-accent)]"
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M6 12h12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="pointer-events-auto sr-only"
          aria-label="كبّر المشغّل"
        />
      )}
    </div>
  );
}
