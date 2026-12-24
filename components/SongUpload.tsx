'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { saveSongPath } from '@/app/admin/actions';

type Phase = 'idle' | 'uploading' | 'saving' | 'done' | 'error';

export default function SongUpload({ orderId }: { orderId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [pct, setPct] = useState(0);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [, startTransition] = useTransition();
  const router = useRouter();

  const busy = phase === 'uploading' || phase === 'saving';

  async function start(file: File) {
    setError('');
    setFileName(file.name);
    if (file.size > 25 * 1024 * 1024) {
      setPhase('error');
      setError('الملف أكبر من ٢٥ ميجا.');
      return;
    }
    setPhase('uploading');
    setPct(0);

    try {
      const res = await fetch('/api/admin/song-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId }),
      });
      if (!res.ok) throw new Error('url');
      const { signedUrl, path } = (await res.json()) as { signedUrl: string; path: string };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open('PUT', signedUrl);
        xhr.setRequestHeader('x-upsert', 'true');
        xhr.setRequestHeader('cache-control', '3600');
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setPct(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`status ${xhr.status}`)));
        xhr.onerror = () => reject(new Error('network'));
        xhr.onabort = () => reject(new Error('abort'));
        xhr.send(file);
      });

      setPct(100);
      setPhase('saving');
      const saved = await saveSongPath(orderId, path);
      if (!saved?.ok) throw new Error('save');
      setPhase('done');
      startTransition(() => router.refresh());
      setTimeout(() => setPhase('idle'), 4000);
    } catch (e) {
      setPhase('error');
      setError('الرفع مكمّلش. جرّب تاني.');
      console.error('song upload', e);
    } finally {
      xhrRef.current = null;
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void start(f);
          }}
          className="field !py-2 text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/20 file:px-2 file:py-1 file:text-gold-light"
        />
        {busy ? (
          <button
            type="button"
            onClick={() => xhrRef.current?.abort()}
            className="btn-ghost !px-3 !py-2 !text-[11.5px]"
          >
            إلغاء
          </button>
        ) : null}
      </div>

      {phase !== 'idle' ? (
        <div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-cream/50">
              {phase === 'uploading' ? `بيرفع ${fileName}` : phase === 'saving' ? 'بيحفظ الملف…' : phase === 'done' ? 'اتحفظ ✓' : 'مشكلة'}
            </span>
            <span dir="ltr" className="ltrnum num text-cream/60">{phase === 'uploading' ? `${pct}%` : phase === 'done' ? '١٠٠%' : ''}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${phase === 'error' ? 'bg-[#8C2F39]' : 'bg-gold'}`}
              style={{ width: `${phase === 'saving' || phase === 'done' ? 100 : pct}%` }}
            />
          </div>
          {error ? <p className="mt-1 text-[11px] text-[#E6A3A9]">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
