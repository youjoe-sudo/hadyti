'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { registerLibrarySong } from '@/app/admin/songs/actions';

const MAX_BYTES = 20 * 1024 * 1024;

type Phase = 'idle' | 'uploading' | 'saving' | 'done';

export default function AddSongForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [sort, setSort] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [doneName, setDoneName] = useState<string | null>(null);

  function reset() {
    setTitle('');
    setArtist('');
    setSort('');
    setFile(null);
    setPct(0);
    setPhase('idle');
    if (fileRef.current) fileRef.current.value = '';
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 2) {
      setError('اكتب اسم الأغنية الأول.');
      return;
    }
    if (!file) {
      setError('اختار ملف الصوت.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('الملف أكبر من ٢٠ ميجا — اضغط الأغنية بجودة أقل.');
      return;
    }

    setPhase('uploading');
    setPct(0);
    try {
      const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
      const res = await fetch('/api/admin/song-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), ext }),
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
      setPhase('saving');
      const saved = await registerLibrarySong({
        title: title.trim(),
        artist: artist.trim(),
        sort: Number(sort) || 0,
        path,
      });
      if (!saved.ok) {
        setError(saved.error ?? 'ماعرفناش نحفظ الأغنية.');
        setPhase('idle');
        return;
      }

      setDoneName(title.trim());
      setPhase('done');
      reset();
      setDoneName(title.trim());
      router.refresh();
    } catch {
      setError('الرفع وقف في النص. جرّب تاني — لو الملف كبير، اضغطه الأول.');
      setPhase('idle');
    }
  }

  const busy = phase === 'uploading' || phase === 'saving';

  return (
    <form onSubmit={submit} className="rounded-2xl border border-gold/25 bg-gradient-to-b from-gold/[0.06] to-transparent p-5">
      <p className="text-[14px] font-semibold text-cream">ضيف أغنية جديدة</p>

      {error && (
        <div className="mt-3 rounded-xl border border-[#8C2F39]/50 bg-[#8C2F39]/10 px-3.5 py-2.5 text-[12px] text-[#E6A3A9]">{error}</div>
      )}
      {phase === 'done' && doneName && (
        <div className="mt-3 rounded-xl border border-[#2E7D5B]/50 bg-[#2E7D5B]/10 px-3.5 py-2.5 text-[12px] text-[#9BE0BE]">
          «{doneName}» اتضافت وظاهرة للعميل دلوقتي.
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="song-title">اسم الأغنية</label>
          <input
            id="song-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            placeholder="مثال: تملي معاك"
            className="field !py-2.5 text-[13px]"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="song-artist">اسم المغني (اختياري)</label>
          <input
            id="song-artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            maxLength={60}
            placeholder="اختياري"
            className="field !py-2.5 text-[13px]"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="song-file">ملف الأغنية</label>
          <input
            id="song-file"
            ref={fileRef}
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="field !py-2 text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/15 file:px-3 file:py-1.5 file:text-[12px] file:text-gold-light"
          />
          <p className="mt-1 text-[11px] text-cream/30">
            MP3 أو M4A أو WAV — لحد ٢٠ ميجا. {file ? `(${(file.size / 1024 / 1024).toFixed(1)} ميجا)` : ''}
          </p>
        </div>
        <div>
          <label className="field-label" htmlFor="song-sort">الترتيب (اختياري)</label>
          <input
            id="song-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            placeholder="آخر القايمة"
            className="field num !py-2.5 text-[13px]"
          />
        </div>
      </div>

      {busy && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="text-cream/50">{phase === 'uploading' ? 'بنرفع الأغنية…' : 'بنحفظها…'}</span>
            <span className="num text-gold-light">{pct}%</span>
          </div>
          <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-gold-light to-gold transition-[width] duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      <button type="submit" disabled={busy} className="btn-gold mt-4 !py-2.5 !text-[13px] disabled:opacity-60">
        {busy ? 'استنى شوية…' : 'ضيف الأغنية'}
      </button>
      <p className="mt-2 text-[11px] text-cream/25">بتظهر في قايمة العميل على طول بعد الحفظ.</p>
    </form>
  );
}
