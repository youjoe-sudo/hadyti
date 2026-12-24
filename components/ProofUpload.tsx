'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { compressImage } from '@/lib/compress';
import { uploadProof } from '@/app/order/actions';
import Heart from '@/components/Heart';

export default function ProofUpload({ code, hasProof }: { code: string; hasProof: boolean }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function pick(f: File | null) {
    if (!f) return;
    setError(null);
    const compressed = await compressImage(f, 1600, 0.85);
    setFile(compressed);
    setPreview(URL.createObjectURL(compressed));
  }

  async function submit() {
    if (!file) return;
    setState('uploading');
    setError(null);
    const fd = new FormData();
    fd.set('code', code);
    fd.set('proof', file, 'proof.jpg');
    try {
      const res = await uploadProof(fd);
      if (res.ok) {
        setState('done');
        router.refresh();
      } else {
        setError(res.error ?? 'مش عارفين نرفع الصورة.');
        setState('idle');
      }
    } catch {
      setError('حصلت مشكلة في الاتصال. جرّب تاني.');
      setState('idle');
    }
  }

  if (hasProof || state === 'done') {
    return (
      <div className="rounded-2xl border border-[#2E7D5B]/40 bg-[#2E7D5B]/10 p-5 text-center">
        <p className="text-[14px] font-semibold text-[#9BE0BE]">وصلتنا صورة التحويل <Heart /></p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/45">
          بنراجع التحويل ونجهز الهدية. هتلاقي حالة الطلب بتتحدث في صفحة التتبّع.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <label className="flex-1 cursor-pointer rounded-2xl border border-dashed border-white/20 bg-navy-soft/40 px-4 py-4 text-center text-[13px] text-cream/50 transition-colors hover:border-gold/50 hover:text-gold-light">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
          />
          {file ? 'غيّر الصورة' : 'اختار صورة التحويل'}
        </label>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="صورة التحويل" className="h-16 w-16 rounded-xl border border-white/10 object-cover" />
        )}
      </div>

      {error && <p className="mt-3 text-[12.5px] text-[#E6A3A9]">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={!file || state === 'uploading'}
        className="btn-gold mt-3 w-full disabled:opacity-50"
      >
        {state === 'uploading' ? 'بنرفع الصورة...' : 'ارفع صورة التحويل'}
      </button>
    </div>
  );
}
