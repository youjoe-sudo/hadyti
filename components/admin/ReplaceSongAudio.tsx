'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { setLibrarySongAudio } from '@/app/admin/songs/actions';

const MAX_BYTES = 20 * 1024 * 1024;

export default function ReplaceSongAudio({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function pick(file: File | null) {
    if (!file) return;
    setNote(null);
    if (file.size > MAX_BYTES) {
      setNote('أكبر من ٢٠ ميجا');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setBusy(true);
    setPct(0);
    try {
      const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
      const res = await fetch('/api/admin/song-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ext }),
      });
      if (!res.ok) throw new Error('url');
      const { signedUrl, path } = (await res.json()) as { signedUrl: string; path: string };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', signedUrl);
        xhr.setRequestHeader('x-upsert', 'true');
        xhr.setRequestHeader('cache-control', '3600');
        xhr.upload.onprogress = (ev) => {
          if (!ev.lengthComputable) return;
          setPct(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`status ${xhr.status}`)));
        xhr.onerror = () => reject(new Error('network'));
        xhr.send(file);
      });

      setPct(100);
      const saved = await setLibrarySongAudio(id, path);
      if (!saved.ok) {
        setNote(saved.error ?? 'ماعرفناش نحفظ الملف');
        setBusy(false);
        return;
      }
      setNote('اتحفظ');
      router.refresh();
    } catch {
      setNote('الرفع وقف — جرّب تاني');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
        aria-label={`بدّل ملف ${title}`}
        disabled={busy}
        onChange={(e) => pick(e.target.files?.[0] ?? null)}
        className="text-[11.5px] text-cream/50 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-2.5 file:py-1 file:text-[11px] file:text-cream/70 disabled:opacity-50"
      />
      {busy && (
        <span className="flex items-center gap-2">
          <span className="h-1 w-24 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </span>
          <span className="num text-[11px] text-gold-light">{pct}%</span>
        </span>
      )}
      {note && <span className={`text-[11px] ${note === 'اتحفظ' ? 'text-[#9BE0BE]' : 'text-[#E6A3A9]'}`}>{note}</span>}
    </div>
  );
}
