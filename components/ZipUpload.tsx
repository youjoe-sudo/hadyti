'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { importGiftZip } from '@/app/admin/gifts/actions';

type Row = { gift_slug: string; recipient_name: string; code: string };

export default function ZipUpload({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [slug, setSlug] = useState('');
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const file = fileRef.current?.files?.[0];
    if (!slug) return setError('اختار الهدية الأول.');
    if (!file) return setError('اختار ملف ZIP.');
    if (!/\.zip$/i.test(file.name)) return setError('الملف لازم يكون ZIP.');
    if (file.size > 60 * 1024 * 1024) return setError('الملف أكبر من ٦٠ ميجا.');

    setBusy(true);
    setError(null);
    setNote('بنرفع الملف…');
    setPct(0);
    try {
      const res = await fetch('/api/admin/zip-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, name: file.name, size: file.size }),
      });
      const json = (await res.json()) as { signedUrl?: string; path?: string; error?: string };
      if (!res.ok || !json.signedUrl || !json.path) throw new Error(json.error ?? 'upload url');

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', json.signedUrl as string);
        xhr.setRequestHeader('Content-Type', 'application/zip');
        xhr.setRequestHeader('x-upsert', 'true');
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setPct(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => (xhr.status < 400 ? resolve() : reject(new Error(`upload ${xhr.status}`)));
        xhr.onerror = () => reject(new Error('upload failed'));
        xhr.send(file);
      });

      setNote('بنفك الملف وبنزّل الصفحة…');
      const fd = new FormData();
      fd.set('slug', slug);
      fd.set('zipPath', json.path);
      const out = await importGiftZip(fd);
      if (!out.ok) throw new Error(out.error ?? 'unzip');
      setNote(`اترفع ${out.count} ملف — الصفحة الرئيسية ${out.entry}`);
      setPct(100);
      if (fileRef.current) fileRef.current.value = '';
      router.refresh();
    } catch (err) {
      setError(`مش عارف أرفع الملف (${err instanceof Error ? err.message : 'error'}). جرّب تاني.`);
      setNote(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div>
        <label className="field-label">الهدية</label>
        <select value={slug} onChange={(e) => setSlug(e.target.value)} className="field !py-2.5 text-[13px]" required>
          <option value="">اختار هدية</option>
          {rows.map((r) => (
            <option key={r.gift_slug} value={r.gift_slug}>
              {r.recipient_name} — {r.code}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">ملف ZIP</label>
        <input
          ref={fileRef}
          type="file"
          accept=".zip,application/zip"
          className="field !py-2 text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/20 file:px-2 file:py-1 file:text-gold-light"
        />
      </div>
      <button type="submit" disabled={busy} className="btn-gold !py-2.5 !text-[13px] disabled:opacity-60">
        {busy ? `${pct}%` : 'ارفع وفك'}
      </button>
      {(note || error) && (
        <p className={`sm:col-span-3 text-[12px] ${error ? 'text-[#E88A8A]' : 'text-cream/55'}`}>{error ?? note}</p>
      )}
      {busy && (
        <div className="sm:col-span-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-gold transition-all" style={{ width: `${pct}%` }} />
        </div>
      )}
    </form>
  );
}
