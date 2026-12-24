import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import { BRAND, packageById } from '@/lib/brand';
import { egp } from '@/lib/format';
import { formatCairoDateTime } from '@/lib/cairo';
import CopyButton from '@/components/CopyButton';
import ProofUpload from '@/components/ProofUpload';
import { ORDER_COLS, type Order } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إتمام الطلب' };

export default async function PayPage({ params }: { params: { code: string } }) {
  const db = serviceClient();
  const { data } = await db
    .from('orders')
    .select(`${ORDER_COLS}, photo_token`)
    .eq('code', params.code.toUpperCase())
    .maybeSingle();
  if (!data) notFound();
  const order = data as unknown as Order & { photo_token?: string | null };
  const photoToken = order.photo_token ?? null;
  const pkg = packageById(order.package_id);

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/" className="text-[13px] text-cream/50 hover:text-cream">← الرئيسية</Link>
        <span className="text-[12.5px] text-cream/35">خطوة الدفع</span>
      </div>

      <div className="container-x max-w-xl pt-10">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-gold/10">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="2" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>
          </div>
          <h1 className="mt-5 font-display text-[26px] font-semibold text-cream">طلبك اتسجل</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-cream/45">
            كود طلبك <span className="num rounded-lg border border-white/15 px-2 py-0.5 text-cream">{order.code}</span>
            <br />احفظه عشان تتابع بيه.
          </p>
        </div>

        <div className="mt-8 rounded-xl2 border border-gold/25 bg-gradient-to-b from-gold/[0.07] to-transparent p-6">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-cream/55">المطلوب تحويله</span>
            <span className="num font-display text-[28px] font-semibold text-gold-light">{egp(order.amount)}</span>
          </div>
          <div className="hairline my-4" />
          <p className="text-[12.5px] text-cream/45">
            {pkg.name} — هدية لـ <span className="text-cream">{order.recipient_name}</span>
            <br />
            بتفتح {formatCairoDateTime(order.open_at)}
          </p>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-navy-soft/40 px-4 py-4">
            <div>
              <p className="text-[11.5px] text-cream/40">فودافون كاش</p>
              <p className="num mt-1 text-[17px] font-semibold text-cream" dir="ltr">{BRAND.vodafoneCash}</p>
            </div>
            <CopyButton value={BRAND.vodafoneCash} />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-navy-soft/40 px-4 py-4">
            <div>
              <p className="text-[11.5px] text-cream/40">إنستاباي</p>
              <p className="mt-1 text-[16px] font-semibold text-cream" dir="ltr">{BRAND.instapay}</p>
            </div>
            <CopyButton value={BRAND.instapay} />
          </div>
        </div>

        <ol className="mt-6 space-y-2.5 text-[13px] leading-relaxed text-cream/45">
          <li>١. حوّل المبلغ على أي من الرقمين فوق.</li>
          <li>٢. خد سكرين شوت للتحويل.</li>
          <li>٣. ارفع الصورة هنا تحت، وإحنا نتأكد ونكمل.</li>
        </ol>

        <div className="mt-7">
          <ProofUpload code={order.code} hasProof={Boolean(order.proof_path)} />
        </div>

        <div className="mt-6 flex flex-col items-center gap-3">
          {photoToken && (
            <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.06] p-5 text-center">
              <p className="text-[13px] font-medium text-cream">صورك، انت اللي ترفعها</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-cream/45">
                لو مش عايز تبعت صورك لنا، ارفعها بنفسك من اللينك الخاص ده. بتظهر في الهدية على طول، ومحدش من الفريق بيشوفها.
              </p>
              <Link href={`/p/${photoToken}`} className="btn-ghost mt-4 w-full !py-2.5 !text-[12.5px]">ارفع صور هديتك</Link>
            </div>
          )}

          <Link href={`/track/${order.code}`} className="text-[13px] text-gold-light hover:underline">
            تابع حالة الطلب
          </Link>
          <a
            href={`https://wa.me/2${BRAND.vodafoneCash}?text=${encodeURIComponent(`أهلاً، عندي طلب هدية بكود ${order.code}`)}`}
            className="text-[12.5px] text-cream/35 hover:text-cream/60"
          >
            أو كلمنا على واتساب لو في أي حاجة
          </a>
        </div>
      </div>
    </div>
  );
}
