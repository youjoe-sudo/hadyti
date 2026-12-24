import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import { BRAND, packageById } from '@/lib/brand';
import { egp } from '@/lib/format';
import { formatCairoDateTime } from '@/lib/cairo';
import CopyButton from '@/components/CopyButton';
import ProofUpload from '@/components/ProofUpload';
import { ORDER_COLS, type Order } from '@/lib/types';
import OrderStatusTimeline from '@/components/OrderStatusTimeline';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'إتمام الطلب' };

export default async function PayPage({ params }: { params: { code: string } }) {
  const db = serviceClient();
  const { data } = await db
    .from('orders')
    .select(`${ORDER_COLS}, photo_token, gift_password`)
    .eq('code', params.code.toUpperCase())
    .maybeSingle();
  if (!data) notFound();
  const order = data as unknown as Order & { photo_token?: string | null; gift_password?: string | null };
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
          {order.gift_password && (
            <p className="mt-3 rounded-xl border border-white/10 bg-navy/40 px-3.5 py-2.5 text-[12px] text-cream/50">
              باسوورد الهدية اللي اخترتها: <span className="font-serifEn text-[14px] tracking-[0.15em] text-cream" dir="ltr">{order.gift_password}</span>
              <span className="mt-1 block text-[11px] text-cream/35">ابعتها لصاحب الهدية في رسالة لوحدها.</span>
            </p>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-cream">حالة طلبك</p>
            <Link href={`/track/${order.code}`} className="text-[11.5px] text-gold-light hover:underline">
              الصفحة الكاملة
            </Link>
          </div>
          <p className="mt-1 text-[11.5px] text-cream/35">بتتحدّث أول ما نستلم الدفع ونبدأ نشتغل — افتح الصفحة دي في أي وقت.</p>
          <div className="mt-5">
            <OrderStatusTimeline status={order.status} hasProof={Boolean(order.proof_path)} compact />
          </div>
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

        <div className="mt-6 rounded-2xl border border-gold/20 bg-gradient-to-b from-gold/[0.05] to-transparent p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
            </span>
            <div>
              <p className="text-[13px] font-medium text-cream">هديتك تفضل بينك وبين اللي بتبعتها له</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-cream/45">
                الرسالة والصور مش بتظهر لفريقنا في لوحة الطلبات — اللي بنشوفه بيانات الطلب والدفع بس. ولينك الهدية انت اللي بتبعته لصاحبها بنفسك؛ إحنا مش بنبعته ولا بنشاركه مع حد.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3">
          {photoToken && (
            <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.06] p-5 text-center">
              <p className="text-[13px] font-medium text-cream">صورك، انت اللي ترفعها</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-cream/45">
                ارفع صورك بنفسك من اللينك الخاص ده — بتظهر في الهدية على طول، ومش بتظهر لفريقنا في لوحة الطلبات.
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
