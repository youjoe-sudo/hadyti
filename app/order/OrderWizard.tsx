'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PACKAGES, SONGS, packageById, type PackageId } from '@/lib/brand';
import { THEMES, GIFT_FONTS } from '@/lib/giftLook';
import { compressImage } from '@/lib/compress';
import { egp, isValidEgyptPhone } from '@/lib/format';
import { submitOrder, finalizeMedia, type MediaItem } from './actions';

type PhotoItem = { file: File; url: string; name: string; caption?: string; kind: 'image' | 'video'; thumb?: string };

function videoPoster(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = url;
    let done = false;
    const finish = (out?: string) => {
      if (done) return;
      done = true;
      URL.revokeObjectURL(url);
      resolve(out);
    };
    v.onloadeddata = () => {
      try {
        v.currentTime = Math.min(0.15, (v.duration || 1) / 3);
      } catch {
        finish();
      }
    };
    v.onseeked = () => {
      try {
        const c = document.createElement('canvas');
        const w = 360;
        const h = Math.round((v.videoHeight / (v.videoWidth || 1)) * w) || 360;
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return finish();
        ctx.drawImage(v, 0, 0, w, h);
        finish(c.toDataURL('image/jpeg', 0.72));
      } catch {
        finish();
      }
    };
    v.onerror = () => finish();
    setTimeout(() => finish(), 4000);
  });
}

const MAX_MEDIA = 12;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 40 * 1024 * 1024;

const STEPS = [
  { key: 'who', label: 'لمين؟' },
  { key: 'message', label: 'الرسالة' },
  { key: 'photos', label: 'الصور' },
  { key: 'song', label: 'الأغنية' },
  { key: 'look', label: 'الشكل' },
  { key: 'when', label: 'الوقت' },
  { key: 'review', label: 'مراجعة' },
] as const;

function defaultOpenAt() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T20:00`;
}

export default function OrderWizard({ initialPackage }: { initialPackage?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const [pkg, setPkg] = useState<PackageId>(
    (PACKAGES.find((p) => p.id === initialPackage)?.id ?? 'plus') as PackageId
  );
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [songId, setSongId] = useState('');
  const [openAt, setOpenAt] = useState(defaultOpenAt);
  const [buyer, setBuyer] = useState('');
  const [phone, setPhone] = useState('');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [giftFont, setGiftFont] = useState<string>(GIFT_FONTS[0].id);
  const [giftTheme, setGiftTheme] = useState<string>(THEMES[0].id);
  const [busyPhotos, setBusyPhotos] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);

  const pkgData = packageById(pkg);
  const song = SONGS.find((s) => s.id === songId);

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), [photos]);

  const maxPhotos = MAX_MEDIA;

  async function addFiles(files: FileList | null) {
    if (!files) return;
    setBusyPhotos(true);
    setError(null);
    const room = maxPhotos - photos.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    const next: PhotoItem[] = [];
    for (const f of picked) {
      const isVideo = f.type.startsWith('video/');
      if (!isVideo && !f.type.startsWith('image/')) continue;
      if (isVideo && f.size > MAX_VIDEO_BYTES) {
        setError(`الفيديو "${f.name}" أكبر من ٤٠ ميجا — جرّب واحد أقصر.`);
        continue;
      }
      if (!isVideo && f.size > MAX_IMAGE_BYTES) {
        setError(`الصورة "${f.name}" كبيرة أوي — جرّب صورة تانية.`);
        continue;
      }
      if (isVideo) {
        const thumb = await videoPoster(f);
        next.push({ file: f, url: URL.createObjectURL(f), name: f.name, kind: 'video', thumb });
      } else {
        const compressed = await compressImage(f);
        next.push({ file: compressed, url: URL.createObjectURL(compressed), name: f.name, kind: 'image' });
      }
    }
    setPhotos((prev) => [...prev, ...next].slice(0, maxPhotos));
    setBusyPhotos(false);
    if (fileInput.current) fileInput.current.value = '';
  }

  function removePhoto(idx: number) {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[idx].url);
      return prev.filter((_, i) => i !== idx);
    });
  }

  function validate(target: number): string | null {
    if (target > 0 && recipient.trim().length < 2) return 'اكتب اسم اللي هتوصله الهدية.';
    if (target > 1 && message.trim().length < 3) return 'اكتب رسالتك — ولو سطر واحد.';
    if (target > 1 && message.length > 700) return 'الرسالة طويلة — خليها أقل من ٧٠٠ حرف.';
    if (target > 3 && !songId) return 'اختار أغنية من القايمة.';
    if (target > 5) {
      if (!openAt) return 'اختار يوم وساعة فتح الهدية.';
      if (new Date(openAt).getTime() < Date.now() - 1000 * 60 * 60 * 24 * 400) return 'اختار وقت صح.';
      if (buyer.trim().length < 2) return 'اكتب اسمك.';
      if (!isValidEgyptPhone(phone)) return 'رقم الموبايل لازم يبقى ١١ رقم ويبدأ بـ ٠١.';
    }
    return null;
  }

  function goNext() {
    const err = validate(step + 1);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function uploadOne(token: string, file: File, index: number, kind: 'image' | 'video', onProgress: (p: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      (async () => {
        try {
          const ext = kind === 'video' ? 'mp4' : file.type === 'image/png' ? 'png' : 'jpg';
          const res = await fetch('/api/order/media-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, index, ext, kind }),
          });
          if (!res.ok) throw new Error('url');
          const { signedUrl, path } = (await res.json()) as { signedUrl: string; path: string };
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', signedUrl);
          xhr.setRequestHeader('x-upsert', 'true');
          xhr.setRequestHeader('cache-control', '3600');
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
          };
          xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(path) : reject(new Error(`status ${xhr.status}`)));
          xhr.onerror = () => reject(new Error('network'));
          xhr.send(file);
        } catch (e) {
          reject(e);
        }
      })();
    });
  }

  async function handleSubmit() {
    const err = validate(STEPS.length);
    if (err) {
      setError(err);
      return;
    }
    setSending(true);
    setError(null);
    setUploadPct(0);

    const fd = new FormData();
    fd.set('recipient_name', recipient.trim());
    fd.set('buyer_name', buyer.trim());
    fd.set('buyer_phone', phone.trim());
    fd.set('message', message.trim());
    fd.set('song_id', songId);
    fd.set('package_id', pkg);
    fd.set('open_at', openAt);
    fd.set('gift_font', giftFont);
    fd.set('gift_theme', giftTheme);

    try {
      const res = await submitOrder(fd);
      if (!res.ok) {
        setError(res.error);
        setSending(false);
        return;
      }

      if (photos.length) {
        const items: MediaItem[] = [];
        for (let i = 0; i < photos.length; i++) {
          const p = photos[i];
          setUploadNote(`بنرفع ${i + 1} من ${photos.length}`);
          const path = await uploadOne(res.token, p.file, i, p.kind, (pct) => {
            setUploadPct(Math.round(((i + pct / 100) / photos.length) * 100));
          });
          items.push({ path, kind: p.kind, caption: p.caption ?? '' });
        }
        setUploadNote('بنحفظ الذكريات…');
        const fin = await finalizeMedia(res.token, items);
        if (!fin.ok) {
          setError('الملفات اترفعت بس ماعرفناش نحفظها. ابعتلنا على واتساب برقم الطلب ' + res.code);
          setSending(false);
          return;
        }
      }

      setUploadNote(null);
      router.push(`/pay/${res.code}`);
    } catch {
      setError('حصلت مشكلة في الاتصال. جرّب تاني.');
      setSending(false);
      setUploadNote(null);
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-navy pb-40">
      {/* progress header */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-navy/90 backdrop-blur-xl">
        <div className="container-x py-4">
          <div className="mb-3 flex items-center justify-between text-[12.5px]">
            <span className="text-cream/50">
              خطوة <span className="num text-cream">{['١', '٢', '٣', '٤', '٥', '٦', '٧'][step]}</span> من ٧
            </span>
            <span className="font-medium text-gold-light">{STEPS[step].label}</span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-l from-gold-light to-gold transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="container-x max-w-2xl pt-8">
        {error && (
          <div className="mb-5 rounded-2xl border border-[#8C2F39]/50 bg-[#8C2F39]/15 px-4 py-3 text-[13.5px] text-[#F0C3C7]">
            {error}
          </div>
        )}

        {/* STEP 0 */}
        {step === 0 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">لمين الهدية؟</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">الاسم اللي هيظهر في أول صفحة الهدية.</p>

            <div className="mt-7">
              <label className="field-label" htmlFor="recipient">اسم اللي هتوصله الهدية</label>
              <input
                id="recipient"
                className="field text-[16px]"
                placeholder="مثال: سارة"
                value={recipient}
                maxLength={60}
                onChange={(e) => setRecipient(e.target.value)}
                autoFocus
              />
            </div>

            <div className="mt-8">
              <p className="field-label">الباقة</p>
              <div className="space-y-3">
                {PACKAGES.map((p) => {
                  const active = p.id === pkg;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPkg(p.id)}
                      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-right transition-all ${
                        active ? 'border-gold/60 bg-gold/[0.08]' : 'border-white/10 bg-navy-soft/40 hover:border-white/20'
                      }`}
                    >
                      <div>
                        <p className="text-[14.5px] font-semibold text-cream">
                          {p.name}
                          {p.highlight && <span className="mr-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10.5px] text-gold-light">الأكثر طلبًا</span>}
                        </p>
                        <p className="mt-1 text-[12px] text-cream/40">{p.tagline}</p>
                      </div>
                      <div className="text-left">
                        <p className="num text-[18px] font-semibold text-cream">{p.price}</p>
                        <p className="text-[10.5px] text-cream/40">جنيه</p>
                      </div>
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${active ? 'border-gold bg-gold' : 'border-white/25'}`}>
                        {active && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0C121E" strokeWidth="3.5" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">اكتب رسالتك</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">الكلام اللي بيتقال في الهدية. خليه من قلبك.</p>
            <div className="mt-7">
              <textarea
                className="field min-h-[220px] resize-none text-[16px] leading-[1.9]"
                placeholder="سارة، كل سنة وانتِ أحلى حاجة في يومي..."
                value={message}
                maxLength={700}
                onChange={(e) => setMessage(e.target.value)}
                autoFocus
              />
              <div className="mt-2 flex justify-between text-[11.5px] text-cream/35">
                <span>ممكن تكتب بالعامية، عادي.</span>
                <span className="num">{message.length} / 700</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">ذكريات تحبها تفتكرها</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">
              صور أو فيديوهات — لحد ١٢. انت اللي بتختار كام واحدة تحب تحطها. اختياري، بس بتفرق كتير.
            </p>

            <input
              ref={fileInput}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              style={{ display: 'none' }}
              tabIndex={-1}
              aria-hidden
              onChange={(e) => addFiles(e.target.files)}
            />

            <div className="mt-7 grid grid-cols-3 gap-3">
              {photos.map((p, i) => (
                <div key={p.url} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10">
                  {p.kind === 'video' ? (
                    p.thumb ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={p.thumb} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <video src={`${p.url}#t=0.1`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                    )
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                  )}
                  {p.kind === 'video' && (
                    <span className="absolute bottom-1.5 right-1.5 z-10 rounded-full bg-navy/80 px-2 py-0.5 text-[10px] text-cream/80 backdrop-blur">فيديو</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute left-1.5 top-1.5 z-10 grid h-6 w-6 place-items-center rounded-full bg-navy/85 text-cream/80 backdrop-blur"
                    aria-label="امسح الصورة"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}

              {photos.length < maxPhotos && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={busyPhotos}
                  className="grid aspect-square place-items-center rounded-2xl border border-dashed border-white/20 bg-navy-soft/40 text-cream/40 transition-colors hover:border-gold/50 hover:text-gold"
                >
                  {busyPhotos ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
                  ) : (
                    <span className="flex flex-col items-center gap-1.5">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                      <span className="text-[11px]">ضيف صورة أو فيديو</span>
                    </span>
                  )}
                </button>
              )}
            </div>

            {photos.length > 0 && (
              <div className="mt-6 space-y-2">
                <p className="field-label">تعليق تحت كل واحدة (اختياري)</p>
                {photos.map((p, i) => (
                  <input
                    key={p.url}
                    value={p.caption ?? ''}
                    maxLength={40}
                    placeholder={`تعليق ${p.kind === 'video' ? 'الفيديو' : 'الصورة'} ${i + 1} — مثلاً: أول مرة نشوف البحر`}
                    onChange={(e) =>
                      setPhotos((prev) => prev.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))
                    }
                    className="field !py-2.5 text-[12.5px]"
                  />
                ))}
              </div>
            )}

            <p className="mt-5 text-[12px] leading-relaxed text-cream/30">
              الصور والفيديوهات بتترفع في مكان خاص، ومش بتظهر لحد غير اللي معاه لينك الهدية بعد ما تفتح.
            </p>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">اختار الأغنية</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">هتشغل أول ما الهدية تفتح.</p>
            <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {SONGS.map((s) => {
                const active = s.id === songId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSongId(s.id)}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-right transition-all ${
                      active ? 'border-gold/60 bg-gold/[0.08]' : 'border-white/10 bg-navy-soft/40 hover:border-white/20'
                    }`}
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${active ? 'bg-gold text-navy' : 'bg-white/5 text-cream/50'}`}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-medium text-cream">{s.title}</span>
                      <span className="block text-[11px] text-cream/40">{s.artist}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}


        {/* STEP 4 — LOOK */}
        {step === 4 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">شكل الهدية</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">اختار الخط والألوان — وده شكلها هيظهر كده بالظبط.</p>

            <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_260px]">
              <div>
                <p className="field-label">الخط</p>
                <div className="grid grid-cols-2 gap-2">
                  {GIFT_FONTS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setGiftFont(f.id)}
                      className={`rounded-xl border px-3 py-2.5 text-right transition-colors ${
                        giftFont === f.id ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/25'
                      }`}
                    >
                      <span className={`${f.cls} block text-[19px] text-cream`}>{f.name}</span>
                      <span className="mt-0.5 block text-[10.5px] text-cream/35">{f.note}</span>
                    </button>
                  ))}
                </div>

                <p className="field-label mt-5">الألوان</p>
                <div className="grid grid-cols-2 gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setGiftTheme(t.id)}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors ${
                        giftTheme === t.id ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-full ring-1 ring-white/20"
                        style={{ background: `linear-gradient(150deg, ${t.top}, ${t.mid} 60%, ${t.deep})` }}
                      />
                      <span className="text-[12.5px] text-cream/80">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* live preview */}
              <div>
                <p className="field-label">معاينة</p>
                {(() => {
                  const t = THEMES.find((x) => x.id === giftTheme) ?? THEMES[0];
                  const f = GIFT_FONTS.find((x) => x.id === giftFont) ?? GIFT_FONTS[0];
                  return (
                    <div
                      className="overflow-hidden rounded-2xl border border-white/10 p-4"
                      style={{ background: `radial-gradient(120% 80% at 50% 0%, ${t.top} 0%, ${t.mid} 55%, ${t.deep} 100%)` }}
                    >
                      <p className="text-center font-marcellus text-[8.5px] uppercase tracking-[0.4em]" style={{ color: t.accentSoft, opacity: 0.7 }}>
                        a gift for
                      </p>
                      <p className={`mt-2 text-center text-[30px] leading-tight ${f.cls}`} style={{ color: t.text }}>
                        {recipient.trim() || 'سارة'}
                      </p>
                      <div className="mt-3 rounded-[3px] px-3 py-3" style={{ backgroundColor: t.paper }}>
                        <p className={`text-[13px] leading-[1.9] ${f.cls}`} style={{ color: t.paperText }}>
                          {(message.trim() || 'كل سنة وانتِ أقرب حاجة لقلبي.').slice(0, 90)}
                        </p>
                      </div>
                      {photos[0] && (
                        <div className="mt-3 rotate-[-2deg] bg-white p-1.5 pb-5 shadow-lg">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={photos[0].url} alt="" className="h-[92px] w-full object-cover" />
                          <p className="mt-1 text-center text-[9.5px]" style={{ color: '#5A4A36' }}>
                            {photos[0].caption || 'تعليق الصورة'}
                          </p>
                        </div>
                      )}
                      <div className="mt-3 text-center">
                        <span className="inline-block rounded-full px-4 py-1.5 text-[11px]" style={{ backgroundColor: t.accent, color: t.deep }}>
                          آه، أكيد
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">إمتى تفتح الهدية؟</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">هتفضل مقفولة لحد الساعة دي بالظبط — بتوقيت القاهرة.</p>

            <div className="mt-7">
              <label className="field-label" htmlFor="openAt">اليوم والساعة</label>
              <input
                id="openAt"
                type="datetime-local"
                className="field num"
                value={openAt}
                onChange={(e) => setOpenAt(e.target.value)}
              />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="buyer">اسمك</label>
                <input id="buyer" className="field" placeholder="اسمك" value={buyer} maxLength={60} onChange={(e) => setBuyer(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="phone">رقم الموبايل (واتساب)</label>
                <input
                  id="phone"
                  className="field num"
                  inputMode="tel"
                  dir="ltr"
                  placeholder="01xxxxxxxxx"
                  value={phone}
                  maxLength={15}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <p className="mt-3 text-[12px] text-cream/30">الرقم ده بنكلمك عليه لو محتاجين نأكد حاجة في الطلب.</p>
          </div>
        )}

        {/* STEP 5 */}
        {step === 6 && (
          <div>
            <h1 className="font-display text-[26px] font-semibold text-cream">راجع الطلب</h1>
            <p className="mt-2 text-[13.5px] text-cream/45">آخر خطوة قبل الدفع.</p>

            <div className="mt-7 space-y-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
              {[
                ['الباقة', `${pkgData.name} — ${egp(pkgData.price)}`],
                ['الهدية لـ', recipient || '—'],
                ['الأغنية', song ? `${song.title} — ${song.artist}` : '—'],
                ['بتفتح', openAt ? new Date(openAt).toLocaleString('ar-EG', { dateStyle: 'full', timeStyle: 'short' }) : '—'],
                ['الصور', photos.length ? `${photos.length} صور` : 'بدون صور'],
                ['من', buyer || '—'],
                ['الموبايل', phone || '—'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-6 bg-navy px-4 py-3.5">
                  <span className="text-[12.5px] text-cream/40">{k}</span>
                  <span className="text-left text-[13.5px] font-medium text-cream">{v}</span>
                </div>
              ))}
            </div>

            {message && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-navy-soft/40 p-4">
                <p className="mb-2 text-[11.5px] text-cream/35">الرسالة</p>
                <p className="whitespace-pre-wrap text-[14px] leading-[1.95] text-cream/80">{message}</p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-gold/30 bg-gold/[0.06] px-5 py-4">
              <span className="text-[13px] text-cream/60">الإجمالي</span>
              <span className="num font-display text-[22px] font-semibold text-gold-light">{egp(pkgData.price)}</span>
            </div>

            <p className="mt-4 text-center text-[11.5px] leading-relaxed text-cream/30">
              هتدفع بعد كده فودافون كاش أو إنستاباي، وترفع صورة التحويل.
            </p>
          </div>
        )}
      </div>

      {/* sticky nav */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.07] bg-navy/95 backdrop-blur-xl">
        <div className="container-x flex max-w-2xl items-center gap-3 py-4">
          {step > 0 && (
            <button type="button" onClick={goBack} className="btn-ghost !px-6">
              رجوع
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={goNext} className="btn-gold flex-1">
              التالي
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={sending} className="btn-gold flex-1 disabled:opacity-60">
              {sending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-navy/30 border-t-navy" />
                  {uploadNote ? `${uploadNote} — ${uploadPct}%` : 'بنحفظ الطلب...'}
                </>
              ) : (
                <>ابعت الطلب وادفع</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
