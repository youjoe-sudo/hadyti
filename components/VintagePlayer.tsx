'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  title: string;
  artist: string;
  autoPlay: boolean;
};

function clock(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VintagePlayer({ src, title, artist, autoPlay }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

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
        className="pointer-events-auto relative overflow-hidden rounded-[20px] border border-[var(--g-accent)]/30 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.95)] backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(165deg, rgba(74,28,43,0.96) 0%, rgba(38,14,22,0.97) 45%, rgba(12,5,8,0.98) 100%)',
        }}
      >
        {/* brass top edge */}
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: 'linear-gradient(to left, transparent, var(--g-accent), transparent)', opacity: 0.55 }}
        />
        <span
          className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full blur-3xl"
          style={{ background: 'var(--g-accent)', opacity: 0.16 }}
        />

        <div className="relative flex items-center gap-3 px-3.5 py-3 sm:gap-4 sm:px-4">
          {/* turntable: record + tonearm + spindle */}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? 'وقّف الموسيقى' : 'شغّل الموسيقى'}
            className="relative grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full outline-none"
          >
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background: 'linear-gradient(150deg, #2B1A1E, #0D0709)',
                boxShadow: 'inset 0 0 0 1px rgba(224,176,74,0.35), inset 0 2px 6px rgba(255,255,255,0.06)',
              }}
            />
            <span
              className={`absolute inset-[3px] rounded-full ${playing ? 'record-spin' : ''}`}
              style={{
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #191014 0 1px, #2e1d22 1px 2px, #120a0c 2px 3.5px, #241519 3.5px 4.5px)',
              }}
            />
            {/* sheen across the vinyl */}
            <span
              className="absolute inset-[3px] rounded-full"
              style={{ background: 'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, transparent 42%, transparent 58%, rgba(255,255,255,0.07) 100%)' }}
            />
            {/* gold label */}
            <span
              className="relative grid h-[22px] w-[22px] place-items-center rounded-full"
              style={{ background: 'radial-gradient(circle at 35% 30%, #F6DFA9, #C79A3E 70%, #8E6A22)' }}
            >
              {playing ? (
                <svg width="7" height="7" viewBox="0 0 24 24" fill="#2A1A0E">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg width="8" height="8" viewBox="0 0 24 24" fill="#2A1A0E">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </span>
            {/* tonearm */}
            <span
              className="pointer-events-none absolute -top-[2px] right-[1px] h-[26px] w-[3px] origin-top rounded-full transition-transform duration-700"
              style={{
                background: 'linear-gradient(180deg, #F0D49B, #A87F2C)',
                transform: `rotate(${playing ? -26 : -42}deg)`,
                boxShadow: '0 0 6px rgba(224,176,74,0.5)',
              }}
            />
          </button>

          <div className="min-w-0 flex-1 sm:w-[236px]">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate font-kufi text-[12.5px] text-[var(--g-text)]/90">{title}</p>
              <span dir="ltr" className="num shrink-0 text-[10px] text-[var(--g-accent)]/55">
                {clock(progress * duration)}
              </span>
            </div>
            <p className="truncate font-kufi text-[10.5px] text-[var(--g-text)]/40">{artist}</p>

            {/* radio dial: scale + needle */}
            <div
              onClick={seek}
              className="relative mt-2 h-4 cursor-pointer"
              role="slider"
              aria-label="موضع الأغنية"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              tabIndex={0}
            >
              <span
                className="absolute inset-x-0 top-1/2 h-[7px] -translate-y-1/2 rounded-full"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to left, rgba(224,176,74,0.42) 0 1px, transparent 1px 7px)',
                  opacity: 0.9,
                }}
              />
              <span
                className="absolute top-1/2 h-[7px] -translate-y-1/2 rounded-full"
                style={{
                  right: 0,
                  width: `${progress * 100}%`,
                  backgroundImage:
                    'repeating-linear-gradient(to left, rgba(246,223,169,0.95) 0 1px, transparent 1px 7px)',
                }}
              />
              <span
                className="absolute top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full"
                style={{
                  right: `calc(${progress * 100}% - 1px)`,
                  background: 'linear-gradient(180deg,#FFF3D2,#E0B04A)',
                  boxShadow: '0 0 10px rgba(246,223,169,0.9)',
                }}
              />
            </div>
            <div className="mt-0.5 flex justify-between">
              <span dir="ltr" className="num text-[9px] text-[var(--g-accent)]/30">
                {duration ? clock(duration) : '--:--'}
              </span>
              <span className="font-kufi text-[9px] text-[var(--g-accent)]/30">أغنية الهدية</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
