import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import { STATUS_FLOW, packageById, type OrderStatus } from '@/lib/brand';
import { formatCairoDateTime } from '@/lib/cairo';
import { egp } from '@/lib/format';
import { ORDER_COLS, type Order } from '@/lib/types';
import Heart from '@/components/Heart';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حالة الطلب' };

export default async function TrackOrderPage({ params }: { params: { code: string } }) {
  const db = serviceClient();
  const { data } = await db
    .from('orders')
    .select(`${ORDER_COLS}, gift_password, photo_token`)
    .eq('code', decodeURIComponent(params.code).toUpperCase())
    .maybeSingle();
  if (!data) notFound();
  const order = data as unknown as Order & { gift_password?: string | null };
  const giftPassword = order.gift_password ?? null;
  const photoToken = (order as { photo_token?: string | null }).photo_token ?? null;
  const pkg = packageById(order.package_id);
  const currentIndex = STATUS_FLOW.findIndex((s) => s.id === order.status);
  const cancelled = order.status === 'cancelled';

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/track" className="text-[13px] text-cream/50 hover:text-cream">← تتبّع تاني</Link>
        <span className="num text-[12.5px] text-cream/40">{order.code}</span>
      </div>

      <div className="container-x max-w-xl pt-10">
        <h1 className="font-display text-[26px] font-semibold text-cream">
          هدية لـ {order.recipient_name}
        </h1>
        <p className="mt-2 text-[13px] text-cream/45">
          {pkg.name} · {egp(order.amount)} · بتفتح {formatCairoDateTime(order.open_at)}
        </p>

        {cancelled ? (
          <div className="mt-8 rounded-2xl border border-[#8C2F39]/50 bg-[#8C2F39]/10 p-5">
            <p className="text-[14px] font-semibold text-[#E6A3A9]">الطلب ده مرفوض</p>
            {order.cancel_reason && <p className="mt-2 text-[13px] leading-relaxed text-cream/70">السبب: {order.cancel_reason}</p>}
            <Link href={`/support?code=${order.code}`} className="btn-ghost mt-4 !py-2.5 !text-[12.5px]">كلمنا عن الطلب</Link>
          </div>
        ) : (
          <div className="mt-9">
            <div className="relative pr-7">
              <div className="absolute bottom-2 right-[9px] top-2 w-px bg-white/10" />
              <div className="space-y-7">
                {STATUS_FLOW.map((s, i) => {
                  const done = i < currentIndex;
                  const active = i === currentIndex;
                  return (
                    <div key={s.id} className="relative">
                      <span
                        className={`absolute -right-7 top-1 grid h-[19px] w-[19px] place-items-center rounded-full border-2 ${
                          done
                            ? 'border-gold bg-gold'
                            : active
                            ? 'border-gold bg-navy'
                            : 'border-white/15 bg-navy'
                        }`}
                      >
                        {done && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#0C121E" strokeWidth="4" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>}
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                      </span>
                      <p className={`text-[14px] font-medium ${done || active ? 'text-cream' : 'text-cream/35'}`}>{s.label}</p>
                      {active && (
                        <p className="mt-1 text-[12px] text-cream/40">
                          {order.status === 'new' && !order.proof_path && 'مستنيين تحويل المبلغ ورفع الصورة.'}
                          {order.status === 'new' && order.proof_path && 'وصلتنا صورة التحويل — بنراجعها دلوقتي.'}
                          {order.status === 'paid' && 'استلمنا الدفع، وبنبدأ نجهز الهدية.'}
                          {order.status === 'building' && 'بنشتغل على الهدية دلوقتي.'}
                          {order.status === 'ready' && 'الهدية جاهزة وهنبعتهالك على واتساب.'}
                          {order.status === 'delivered' && 'اتسلمت — نتمنى تعجبكم <Heart />'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {(order.status === 'ready' || order.status === 'delivered') && order.gift_slug && (
          <div className="mt-9 rounded-2xl border border-gold/30 bg-gold/[0.07] p-5">
            <p className="text-[13px] text-cream/60">لينك الهدية</p>
            <p className="mt-2 break-all text-[13px] text-gold-light" dir="ltr">
              {process.env.NEXT_PUBLIC_SITE_URL || 'https://hadyti.vercel.app'}/g/{order.gift_slug}
            </p>
            {giftPassword && (
              <div className="mt-3 rounded-xl border border-gold/25 bg-navy/40 px-4 py-3">
                <p className="text-[12px] text-cream/50">كلمة سر الهدية</p>
                <p className="mt-1 font-serifEn text-[17px] tracking-[0.18em] text-cream" dir="ltr">{giftPassword}</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream/40">
                  ابعتِها لصاحب الهدية في رسالة لوحدها، مش مع اللينك.
                </p>
              </div>
            )}
            <Link href={`/g/${order.gift_slug}`} className="btn-gold mt-4 w-full">افتح الهدية</Link>
          </div>
        )}

        {order.status === 'new' && (
          <Link href={`/pay/${order.code}`} className="btn-ghost mt-8 w-full">كمّل الدفع</Link>
        )}

        {photoToken && (

          <div className="mt-6 rounded-2xl border border-white/10 bg-navy-soft/40 p-4">

            <p className="text-[12.5px] text-cream/60">صور هديتك</p>

            <p className="mt-1.5 text-[12px] leading-relaxed text-cream/40">تقدر تضيف أو تغيّر الصور بنفسك من اللينك الخاص ده — محدش من الفريق بيشوفها.</p>

            <Link href={`/p/${photoToken}`} className="mt-3 inline-block text-[12.5px] text-gold-light hover:underline">افتح لينك الصور</Link>

          </div>

        )}


        {!cancelled && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-navy-soft/40 p-4 text-center">
            <p className="text-[12.5px] text-cream/50">عندك استفسار؟ افتح تذكرة وهنرد عليك هنا.</p>
            <Link href={`/support?code=${order.code}`} className="mt-2 inline-block text-[12.5px] text-gold-light hover:underline">افتح تذكرة دعم</Link>
          </div>
        )}
      </div>
    </div>
  );
}
