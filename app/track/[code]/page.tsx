import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import { STATUS_FLOW, packageById, type OrderStatus } from '@/lib/brand';
import { formatCairoDateTime } from '@/lib/cairo';
import { egp } from '@/lib/format';
import { ORDER_COLS, type Order } from '@/lib/types';
import OrderStatusTimeline from '@/components/OrderStatusTimeline';
import { currentSiteUrl } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'حالة الطلب' };

export default async function TrackOrderPage({ params }: { params: { code: string } }) {
  const siteUrl = currentSiteUrl();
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
            <OrderStatusTimeline status={order.status} hasProof={Boolean(order.proof_path)} />
          </div>
        )}

        {(order.status === 'ready' || order.status === 'delivered') && order.gift_slug && (
          <div className="mt-9 rounded-2xl border border-gold/30 bg-gold/[0.07] p-5">
            <p className="text-[13px] text-cream/60">لينك الهدية</p>
            <p className="mt-2 break-all text-[13px] text-gold-light" dir="ltr">
              {siteUrl}/g/{order.gift_slug}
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

            <p className="mt-1.5 text-[12px] leading-relaxed text-cream/40">تقدر تضيف أو تغيّر الصور بنفسك من اللينك الخاص ده — الصور مش بتظهر لفريقنا في لوحة الطلبات.</p>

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
