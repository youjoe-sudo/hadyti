'use client';

import { useRef, useState } from 'react';

type Props = {
  src: string;
  caption: string | null;
};

export default function GiftVideo({ src, caption }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showChrome, setShowChrome] = useState(true);

  function play() {
    const v = video.current;
    if (!v) return;
    v.play()
      .then(() => {
        setPlaying(true);
        setStarted(true);
        setShowChrome(true);
        window.setTimeout(() => setShowChrome(false), 2600);
      })
      .catch(() => {});
  }

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      play();
    } else {
      v.pause();
      setPlaying(false);
      setShowChrome(true);
    }
  }

  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const v = video.current;
    if (!v || !v.duration) return;
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, 1 - (e.clientX - box.left) / box.width));
    v.currentTime = ratio * v.duration;
    setProgress(ratio);
  }

  return (
    <figure className="polaroid shrink-0 snap-center" style={{ transform: 'rotate(2.1deg)' }}>
      <div
        className="relative h-[320px] w-[250px] overflow-hidden bg-[#120A0C]"
        onClick={toggle}
        onMouseMove={() => {
          if (playing) setShowChrome(true);
        }}
        onMouseLeave={() => {
          if (playing) setShowChrome(false);
        }}
      >
        <video
          ref={video}
          src={`${src}#t=0.1`}
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            try {
              v.currentTime = 0.15;
            } catch {
              /* ignore */
            }
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress(v.currentTime / v.duration);
          }}
          onEnded={() => {
            setPlaying(false);
            setShowChrome(true);
          }}
        />

        {/* poster veil + gold play badge */}
        {!playing && (
          <span className="absolute inset-0 grid place-items-center bg-gradient-to-t from-black/60 via-black/10 to-black/30">
            <span
              className="grid h-14 w-14 place-items-center rounded-full border border-[#F3D79A]/50 shadow-[0_10px_30px_-8px_rgba(224,176,74,0.7)] backdrop-blur-sm"
              style={{ background: 'linear-gradient(180deg, rgba(243,215,154,0.95), rgba(199,154,62,0.95))' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#2A1A0E">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="absolute bottom-3 left-0 right-0 text-center font-kufi text-[11px] tracking-normal text-[#F6EBD6]/70">
              شغّل الفيديو
            </span>
          </span>
        )}

        {/* minimal chrome: thin gold progress line, fades out */}
        {started && (
          <div
            className={`absolute inset-x-0 bottom-0 px-3 pb-2.5 transition-opacity duration-700 ${showChrome ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="mb-1.5 flex items-center justify-between">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle();
                }}
                aria-label={playing ? 'وقّف الفيديو' : 'شغّل الفيديو'}
                className="grid h-6 w-6 place-items-center rounded-full bg-black/45 text-[#F3D79A] backdrop-blur"
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                  {playing ? (
                    <>
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </>
                  ) : (
                    <path d="M8 5v14l11-7z" />
                  )}
                </svg>
              </button>
            </div>
            <div onClick={seek} className="relative h-2 cursor-pointer" role="slider" aria-label="موضع الفيديو" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} tabIndex={0}>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/25" />
              <span className="absolute top-1/2 h-px -translate-y-1/2 bg-[#F3D79A]" style={{ right: 0, width: `${progress * 100}%` }} />
              <span className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#F3D79A] shadow-[0_0_8px_rgba(243,215,154,0.9)]" style={{ right: `calc(${progress * 100}% - 4px)` }} />
            </div>
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-center font-playfair text-[14px] italic text-[#5A4A36]">{caption}</figcaption>
    </figure>
  );
}
