'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PACKAGES, packageById, type PackageId } from '@/lib/brand';
import { THEMES, GIFT_FONTS, GIFT_COVERS } from '@/lib/giftLook';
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

type SongUpload = { name: string; path: string; pct: number; state: 'uploading' | 'done' | 'error'; dur?: number; preview?: string };

const MAX_MEDIA = 12;
const MAX_SONG_BYTES = 20 * 1024 * 1024;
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

type WizardSong = { id: string; title: string; artist: string; audio: string | null };

export default function OrderWizard({ initialPackage, songs }: { initialPackage?: string; songs: WizardSong[] }) {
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
  const [songUpload, setSongUpload] = useState<SongUpload | null>(null);
  const [openAt, setOpenAt] = useState(defaultOpenAt);
  const [buyer, setBuyer] = useState('');
  const [giftPassword, setGiftPassword] = useState('');
  const [occasion, setOccasion] = useState<'newyear' | 'birthday'>('newyear');
  const [showPw, setShowPw] = useState(false);
  const [phone, setPhone] = useState('');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [giftFont, setGiftFont] = useState<string>(GIFT_FONTS[0].id);
  const [giftTheme, setGiftTheme] = useState<string>(THEMES[0].id);
  const [giftCover, setGiftCover] = useState<string>(GIFT_COVERS[0].id);
  const [busyPhotos, setBusyPhotos] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);
  const previewAudio = useRef<HTMLAudioElement>(null);
  const [songPlaying, setSongPlaying] = useState(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const listAudio = useRef<HTMLAudioElement | null>(null);

  const pkgData = packageById(pkg);
  const song = songs.find((s) => s.id === songId);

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

  function audioDuration(file: File): Promise<number | undefined> {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const a = document.createElement('audio');
      let settled = false;
      const done = (d?: number) => {
        if (settled) return;
        settled = true;
        URL.revokeObjectURL(url);
        resolve(d);
      };
      a.preload = 'metadata';
      a.src = url;
      a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration : undefined);
      a.onerror = () => done(undefined);
      window.setTimeout(() => done(undefined), 3000);
    });
  }

  async function addSong(file: File | null) {
    if (!file) return;
    setError(null);
    const isAudio = file.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(file.name);
    if (!isAudio) {
      setError('لازم ملف صوت — MP3 أو M4A أو WAV.');
      return;
    }
    if (file.size > MAX_SONG_BYTES) {
      setError('ملف الأغنية أكبر من ٢٠ ميجا — جرّب ملف أصغر أو صوت أوضح بجودة أقل.');
      return;
    }
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const draft = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    const clean = file.name.replace(/\.[^.]+$/, '').trim().slice(0, 60) || 'أغنيتك';
    const preview = URL.createObjectURL(file);

    setSongId('');
    setSongUpload({ name: clean, path: '', pct: 0, state: 'uploading', preview });

    try {
      const res = await fetch('/api/order/song-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft, ext }),
      });
      if (!res.ok) throw new Error('url');
      const { signedUrl, path } = (await res.json()) as { signedUrl: string; path: string };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', signedUrl);
        xhr.setRequestHeader('x-upsert', 'true');
        xhr.setRequestHeader('cache-control', '3600');
        xhr.upload.onprogress = (e) => {
          if (!e.lengthComputable) return;
          const pct = Math.min(99, Math.round((e.loaded / e.total) * 100));
          setSongUpload((u) => (u ? { ...u, pct } : u));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`status ${xhr.status}`)));
        xhr.onerror = () => reject(new Error('network'));
        xhr.send(file);
      });

      const dur = await audioDuration(file);
      setSongUpload((u) => (u ? { ...u, path, pct: 100, state: 'done', dur } : u));
    } catch {
      setSongUpload((u) => (u ? { ...u, state: 'error' } : null));
      setError('الرفع وقف في النص. جرّب تاني — أو اختار أغنية من القايمة.');
    }
  }

  function clearSong() {
    if (songUpload?.preview) URL.revokeObjectURL(songUpload.preview);
    setSongUpload(null);
    setSongPlaying(false);
    if (audioInput.current) audioInput.current.value = '';
  }

  function stopListPreview() {
    const el = listAudio.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setPreviewingId(null);
  }

  function toggleListPreview(id: string, url: string) {
    const el = listAudio.current;
    if (!el) return;
    if (previewingId === id) {
      stopListPreview();
      return;
    }
    // one thing plays at a time: the uploaded file or one song from the list
    if (previewAudio.current) previewAudio.current.pause();
    setSongPlaying(false);
    el.pause();
    el.src = url;
    el.currentTime = 0;
    setPreviewingId(id);
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.catch(() => {
        setPreviewingId(null);
        setError('مش قادرين نشغل معاينة الأغنية دي — جرّب واحدة تانية.');
      });
    }
  }

  function toggleSongPreview() {
    const a = previewAudio.current;
    if (!a) return;
    if (a.paused) {
      stopListPreview();
      a.play()
        .then(() => setSongPlaying(true))
        .catch(() => setSongPlaying(false));
    } else {
      a.pause();
      setSongPlaying(false);
    }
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
    if (target > 3 && !songId && songUpload?.state !== 'done') return 'اختار أغنية من القايمة أو ارفع ملف من موبايلك.';
    if (target > 5) {
      if (!openAt) return 'اختار يوم وساعة فتح الهدية.';
      if (new Date(openAt).getTime() < Date.now() - 1000 * 60 * 60 * 24 * 400) return 'اختار وقت صح.';
      if (buyer.trim().length < 2) return 'اكتب اسمك.';
      if (!isValidEgyptPhone(phone)) return 'رقم الموبايل لازم يبقى ١١ رقم ويبدأ بـ ٠١.';
      if (giftPassword.trim().length > 0 && giftPassword.trim().length < 4) return 'باسوورد الهدية ٤ حروف على الأقل — أو سيبها فاضية.';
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
    fd.set('song_id', songId || 'custom');
    if (songUpload?.state === 'done' && songUpload.path) {
      fd.set('song_upload_path', songUpload.path);
      fd.set('song_upload_title', songUpload.name);
    }
    fd.set('package_id', pkg);
    fd.set('open_at', openAt);
    fd.set('gift_font', giftFont);
    fd.set('gift_theme', giftTheme);
    fd.set('gift_cover', giftCover);
    if (giftPassword.trim()) fd.set('gift_password', giftPassword.trim());
    fd.set('occasion', occasion);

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
            <p className="mt-2 text-[13px] text-cream/45">دوس على ▶ عند أي أغنية تسمعها قبل ما تختارها.</p>
            <p className="mt-2 text-[13.5px] text-cream/45">هتشغل أول ما الهدية تفتح.</p>

            <input
              ref={audioInput}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
              className="hidden"
              style={{ display: 'none' }}
              tabIndex={-1}
              aria-hidden
              onChange={(e) => addSong(e.target.files?.[0] ?? null)}
            />

            {/* upload your own song */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-b from-gold/[0.07] via-gold/[0.03] to-transparent">
              {!songUpload ? (
                <button
                  type="button"
                  onClick={() => audioInput.current?.click()}
                  className="flex w-full items-center gap-3.5 px-4 py-4 text-right transition-colors hover:bg-gold/[0.06]"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 bg-navy text-gold">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
                      <path d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-cream">ارفع أغنتك من موبايلك</span>
                    <span className="mt-0.5 block text-[11.5px] text-cream/40">MP3 أو M4A أو WAV — لحد ٢٠ ميجا</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-gold/70">اختار ملف</span>
                </button>
              ) : (
                <div className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={toggleSongPreview}
                      disabled={songUpload.state !== 'done'}
                      aria-label={songPlaying ? 'وقّف' : 'اسمع'}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 bg-navy text-gold disabled:opacity-50"
                    >
                      {songUpload.state === 'uploading' ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
                      ) : songPlaying ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                      ) : (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-cream">{songUpload.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-cream/40">
                        {songUpload.state === 'uploading' && <span>بنرفع… <span className="num text-gold-light">{songUpload.pct}%</span></span>}
                        {songUpload.state === 'done' && (
                          <>
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gold"><path d="M20 6L9 17l-5-5" /></svg>
                            <span className="text-gold-light">تم الرفع</span>
                            {songUpload.dur ? <span className="num" dir="ltr">· {Math.floor(songUpload.dur / 60)}:{String(Math.floor(songUpload.dur % 60)).padStart(2, '0')}</span> : null}
                          </>
                        )}
                        {songUpload.state === 'error' && <span className="text-[#E6A3A9]">الرفع وقف — جرّب تاني</span>}
                      </p>
                    </div>
                    <button type="button" onClick={clearSong} aria-label="شيل الملف" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/5 text-cream/50 hover:text-cream">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
                    </button>
                  </div>

                  {/* progress bar */}
                  <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="relative h-full rounded-full bg-gradient-to-l from-gold-light to-gold transition-[width] duration-300 ease-out"
                      style={{ width: `${songUpload.pct}%` }}
                    >
                      {songUpload.state === 'uploading' && (
                        <span className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-l from-transparent via-white/50 to-transparent" />
                      )}
                    </div>
                  </div>
                  {songUpload.preview && songUpload.state === 'done' && (
                    <audio ref={previewAudio} src={songUpload.preview} onEnded={() => setSongPlaying(false)} className="hidden" />
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-[11.5px] text-cream/35">أو اختار من القايمة</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <audio ref={listAudio} onEnded={() => setPreviewingId(null)} className="hidden" preload="none" />

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {songs.map((s) => {
                const active = s.id === songId && !songUpload;
                const playing = previewingId === s.id;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 rounded-2xl border px-3 py-3 transition-all ${
                      active ? 'border-gold/60 bg-gold/[0.08]' : 'border-white/10 bg-navy-soft/40 hover:border-white/20'
                    }`}
                  >
                    {s.audio ? (
                      <button
                        type="button"
                        onClick={() => toggleListPreview(s.id, s.audio as string)}
                        aria-label={playing ? `وقّف معاينة ${s.title}` : `اسمع ${s.title}`}
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${
                          playing ? 'border-gold bg-gold text-navy' : 'border-white/15 bg-white/5 text-cream/60 hover:border-gold/50 hover:text-gold-light'
                        }`}
                      >
                        {playing ? (
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                        ) : (
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                        )}
                      </button>
                    ) : (
                      <span className="shrink-0 px-1 text-[10px] leading-tight text-cream/25">معاينة<br />مش متاحة</span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        clearSong();
                        setSongId(s.id);
                        stopListPreview();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-right"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium text-cream">{s.title}</span>
                        {s.artist ? <span className="block truncate text-[11px] text-cream/40">{s.artist}</span> : null}
                      </span>
                      {active && (
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-[10px] text-navy">✓</span>
                      )}
                    </button>
                  </div>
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

                <p className="field-label mt-5">شكل الظرف</p>
                <div className="grid grid-cols-2 gap-2">
                  {GIFT_COVERS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setGiftCover(c.id)}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right transition-colors ${
                        giftCover === c.id ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="relative grid h-8 w-10 shrink-0 place-items-center overflow-hidden rounded-[3px]"
                        style={{
                          background:
                            c.id === 'wax'
                              ? 'linear-gradient(180deg,#3A1220,#0A0406)'
                              : c.id === 'night'
                              ? 'linear-gradient(180deg,#14203C,#080C16)'
                              : c.id === 'ribbon'
                              ? 'linear-gradient(180deg,#F8ECD3,#E4CCA1)'
                              : 'linear-gradient(180deg,#F3E4C8,#DFC79A)',
                          boxShadow: 'inset 0 0 0 1px rgba(201,169,97,0.5)',
                        }}
                      >
                        {c.id === 'ribbon' && (
                          <span className="absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2" style={{ background: 'linear-gradient(90deg,#C79B3C,#F0D89A,#C79B3C)' }} />
                        )}
                        {c.id === 'night' && (
                          <span className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(1px 1px at 20% 30%, #E8C778, transparent), radial-gradient(1px 1px at 70% 20%, #E8C778, transparent), radial-gradient(1px 1px at 55% 70%, #E8C778, transparent), radial-gradient(1px 1px at 85% 60%, #E8C778, transparent)' }} />
                        )}
                        <span
                          className="relative z-10 h-2.5 w-2.5 rounded-full"
                          style={{ background: c.id === 'wax' ? 'radial-gradient(circle at 35% 30%, #A81E2E, #6C0F1B)' : 'linear-gradient(180deg,#E8C778,#A9791C)' }}
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12.5px] text-cream/80">{c.name}</span>
                        <span className="block text-[10px] text-cream/35">{c.note}</span>
                      </span>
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

            <div className="mt-7">
              <p className="field-label">المناسبة</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {([
                  ['newyear', 'هدية رأس سنة', 'Happy New Year'],
                  ['birthday', 'هدية عيد ميلاد', 'Happy Birthday'],
                ] as const).map(([id, label, en]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setOccasion(id)}
                    className={`rounded-2xl border px-4 py-3 text-right transition ${
                      occasion === id
                        ? 'border-gold/70 bg-gold/10 text-cream'
                        : 'border-white/10 bg-navy-soft/40 text-cream/60 hover:border-white/25'
                    }`}
                  >
                    <span className="block text-[13.5px] font-medium">{label}</span>
                    <span className="mt-0.5 block font-marcellus text-[10.5px] uppercase tracking-[0.28em] text-gold/70">{en}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11.5px] text-cream/35">العنوان اللي هيظهر في أول صفحة الهدية بيتغير على حسب اختيارك.</p>
            </div>

            <div className="mt-7 rounded-2xl border border-white/10 bg-navy-soft/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-cream">باسوورد للهدية (اختياري)</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-cream/40">
                    لو حابب الهدية متتفتحش غير بكلمة سر انت تختارها، اكتبها هنا. سيبها فاضية لو مش عايزها.
                  </p>
                </div>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/10 text-gold">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                    <rect x="4" y="10" width="16" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 018 0v3" />
                  </svg>
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input
                  id="giftPassword"
                  type={showPw ? 'text' : 'password'}
                  className="field num !py-2.5 text-[14px]"
                  placeholder="مثال: 2027"
                  value={giftPassword}
                  maxLength={30}
                  autoComplete="new-password"
                  onChange={(e) => setGiftPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="shrink-0 rounded-xl border border-white/10 px-3 py-2 text-[11.5px] text-cream/55 hover:text-cream"
                >
                  {showPw ? 'اخفيها' : 'وريها'}
                </button>
              </div>
              {giftPassword.trim().length > 0 && (
                <p className="mt-2 text-[11px] text-cream/35">هتظهرلك في صفحة الطلب عشان تبعتها لصاحب الهدية في رسالة لوحدها.</p>
              )}
            </div>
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
                ['الأغنية', songUpload?.state === 'done' ? `ملفك: ${songUpload.name}` : song ? `${song.title} — ${song.artist}` : '—'],
                ['بتفتح', openAt ? new Date(openAt).toLocaleString('ar-EG', { dateStyle: 'full', timeStyle: 'short' }) : '—'],
                ['الصور', photos.length ? `${photos.length} صور` : 'بدون صور'],
                ['من', buyer || '—'],
                ['الموبايل', phone || '—'],
                ['المناسبة', occasion === 'birthday' ? 'عيد ميلاد' : 'رأس سنة'],
                ['باسوورد الهدية', giftPassword.trim() ? giftPassword.trim() : 'بدون'],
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
