'use client';

import { useRef, useState } from 'react';

type Song = { title: string; artist: string; audio: string | null };

/** Small playlist: one song plays at a time, tap again to stop. */
export default function SongPicker({ songs }: { songs: Song[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<number | null>(null);

  function toggle(i: number) {
    const a = audio.current;
    const s = songs[i];
    if (!a || !s?.audio) return;
    if (playing === i) {
      a.pause();
      setPlaying(null);
      return;
    }
    a.pause();
    a.src = s.audio;
    a.currentTime = 0;
    setPlaying(i);
    a.play().catch(() => setPlaying(null));
  }

  if (!songs.length) return null;

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <audio ref={audio} onEnded={() => setPlaying(null)} className="hidden" preload="none" />
      <div className="space-y-2">
        {songs.map((s, i) => (
          <div key={`${s.title}-${i}`} className="flex items-center gap-3 rounded-2xl border border-[var(--g-accent)]/20 bg-black/20 px-3 py-2.5">
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-label={playing === i ? `وقّف ${s.title}` : `اسمع ${s.title}`}
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${
                playing === i
                  ? 'border-[var(--g-accent)] bg-[var(--g-accent)] text-[#20140A]'
                  : 'border-[var(--g-accent)]/35 text-[var(--g-accent)]/85'
              }`}
            >
              {playing === i ? (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              ) : (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>
            <div className="min-w-0 flex-1 text-right">
              <p className="truncate text-[13px] text-[var(--g-text)]">{s.title}</p>
              {s.artist ? <p className="truncate text-[11px] text-[var(--g-text)]/45">{s.artist}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
