'use client';

import { useRef, useState } from 'react';

type Photo = { id: string; url: string; position: number };

export default function PhotoManager({ token, initial, max = 6 }: { token: string; initial: Photo[]; max?: number }) {
  const [photos, setPhotos] = useState<Photo[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files || !files.length) return;
    setBusy(true);
    setError(null);
    const form = new FormData();
    Array.from(files).slice(0, Math.max(0, max - photos.length)).forEach((f) => form.append('photos', f));
    try {
      const res = await fetch(`/api/photo/${token}`, { method: 'POST', body: form });
      if (!res.ok) throw new Error('upload');
      const json = (await res.json()) as { added: Photo[] };
      setPhotos((prev) => [...prev, ...json.added]);
    } catch {
      setError('الصور ما اترفعتش. جرّب تاني.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  async function remove(id: string) {
    const before = photos;
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    try {
      const res = await fetch(`/api/photo/${token}?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('delete');
    } catch {
      setPhotos(before);
      setError('ما قدرناش نمسح الصورة. جرّب تاني.');
    }
  }

  return (
    <div>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />

      <div className="grid grid-cols-3 gap-3">
        {photos.map((p) => (
          <div key={p.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(p.id)}
              aria-label="امسح الصورة"
              className="absolute left-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-navy/85 text-cream/80 backdrop-blur hover:text-[#E6A3A9]"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}

        {photos.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="grid aspect-square place-items-center rounded-2xl border border-dashed border-white/20 bg-navy-soft/40 text-cream/40 transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
          >
            {busy ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
            ) : (
              <span className="flex flex-col items-center gap-1.5">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-[11px]">ضيف صورة</span>
              </span>
            )}
          </button>
        )}
      </div>

      {error && <p className="mt-3 text-[12.5px] text-[#E6A3A9]">{error}</p>}

      <p className="mt-5 text-[12px] leading-relaxed text-cream/35">
        {photos.length === 0
          ? 'لسه مفيش صور. ضيف لحد ٦ صور وهتظهر في الهدية أول ما تفتح.'
          : `${photos.length} صور مرفوعة. تقدر تمسح أي صورة وتضيف غيرها في أي وقت قبل ما الهدية تفتح.`}
      </p>
    </div>
  );
}
