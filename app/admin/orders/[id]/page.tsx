import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { signedUrl } from '@/lib/storage';
import { BRAND, PACKAGES, SONGS, STATUS_FLOW, STATUS_META, packageById } from '@/lib/brand';
import { egp } from '@/lib/format';
import { formatCairoDateTime, utcToCairoInput } from '@/lib/cairo';
import { blockBuyer, cancelOrder, regenerateLink, reopenOrder, setStatus, updateOrder, uploadSong } from '../../actions';
import CopyButton from '@/components/CopyButton';
import { ORDER_COLS, type Order, type  OrderPhoto } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تفاصيل الطلب', robots: { index: false, follow: false } };

export default async function AdminOrderPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const { data } = await db.from('orders').select(ORDER_COLS).eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const order = data as Order;

  const { data: photoRows } = await db
    .from('order_photos')
    .select('id, order_id, storage_path, position')
    .eq('order_id', order.id)
    .order('position', { ascending: true });

  const photos = await Promise.all(
    ((photoRows ?? []) as OrderPhoto[]).map(async (p) => ({ ...p, url: await signedUrl('gift-photos', p.storage_path, 3600) }))
  );
  const proofUrl = await signedUrl('payment-proofs', order.proof_path, 3600);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  const giftUrl = order.gift_slug ? `${siteUrl}/g/${order.gift_slug}` : null;
  const pkg = packageById(order.package_id);
  const meta = STATUS_META[order.status];

  const waText = giftUrl
    ? `أهلاً ${order.buyer_name}، هديتك جاهزة 🤍\n${order.recipient_name} تقدر تفتحها من اللينك ده:\n${giftUrl}`
    : '';

  return (
    <div className="min-h-screen bg-navy pb-24">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <Link href="/admin" className="text-[13px] text-cream/50 hover:text-cream">← كل الطلبات</Link>
          <span className="num text-[13px] text-gold-light">{order.code}</span>
        </div>
      </div>

      <div className="container-x grid gap-6 pt-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* left: details */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-[22px] font-semibold text-cream">هدية لـ {order.recipient_name}</h1>
                <p className="mt-1 text-[12.5px] text-cream/40">
                  {pkg.name} · {egp(order.amount)} · {formatCairoDateTime(order.open_at)}
                </p>
              </div>
              <span className={`chip ${meta.className}`}>{meta.label}</span>
            </div>

            <div className="mt-4 grid gap-2 text-[12.5px] text-cream/50 sm:grid-cols-2">
              <p>من: <span className="text-cream/80">{order.buyer_name}</span></p>
              <p>موبايل: <a href={`tel:${order.buyer_phone}`} dir="ltr" className="text-cream/80">{order.buyer_phone}</a></p>
              <p>اتعمل: {formatCairoDateTime(order.created_at)}</p>
              <p>IP: <span dir="ltr" className="text-cream/70">{order.buyer_ip ?? '—'}</span></p>
              <p>فتحت: {order.gift_opened_at ? formatCairoDateTime(order.gift_opened_at) : 'لسه'}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="mb-2 text-[11.5px] text-cream/40">الرسالة</p>
            <p className="whitespace-pre-wrap text-[14px] leading-[2] text-cream/85">{order.message}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="mb-3 text-[11.5px] text-cream/40">صورة التحويل</p>
            {proofUrl ? (
              <a href={proofUrl} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={proofUrl} alt="إثبات التحويل" className="max-h-80 w-full rounded-xl border border-white/10 object-contain" />
              </a>
            ) : (
              <p className="text-[12.5px] text-cream/30">لسه مرفوعة.</p>
            )}
          </div>

          <details className="group rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] text-cream/60">
              <span>صور الهدية ({photos.length})</span>
              <span className="text-cream/30 transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-3">
            {photos.length === 0 ? (
              <p className="text-[12.5px] text-cream/30">مفيش صور.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((p) => (
                  <a key={p.id} href={p.url ?? '#'} target="_blank" rel="noreferrer" className="aspect-square overflow-hidden rounded-xl border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url ?? ''} alt="" className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            )}
            </div>
          </details>

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="mb-3 text-[11.5px] text-cream/40">الأغنية</p>
            <p className="text-[13px] text-cream/80">
              {SONGS.find((s) => s.id === order.song_id)?.title} — {SONGS.find((s) => s.id === order.song_id)?.artist}
            </p>
            {order.song_audio_path ? (
              <audio controls src={(await signedUrl('songs', order.song_audio_path, 3600)) ?? undefined} className="mt-3 w-full" />
            ) : (
              <p className="mt-2 text-[12px] text-cream/30">مفيش ملف صوتي — ارفع mp3 عشان الأغنية تشتغل في الهدية.</p>
            )}
            <form action={uploadSong} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={order.id} />
              <input type="file" name="audio" accept="audio/*" className="field !py-2 text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/20 file:px-2 file:py-1 file:text-gold-light" />
              <button className="btn-ghost !px-4 !py-2 !text-[12px]">ارفع</button>
            </form>
          </div>
        </div>

        {/* right: controls */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-gold/25 bg-gold/[0.05] p-5">
            <p className="mb-3 text-[11.5px] text-cream/45">الحالة</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_FLOW.map((s) => (
                <form key={s.id} action={setStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value={s.id} />
                  <button
                    className={`rounded-xl border px-3 py-2 text-[12px] transition-colors ${
                      order.status === s.id ? 'border-gold bg-gold text-navy font-semibold' : 'border-white/15 text-cream/60 hover:border-gold/50 hover:text-gold-light'
                    }`}
                  >
                    {s.short}
                  </button>
                </form>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-cream/30">
              أول ما تحولها «مدفوع» بيتعمل لينك الهدية لوحده.
            </p>
          </div>

          <div className="rounded-2xl border border-[#8C2F39]/40 bg-[#8C2F39]/[0.06] p-5">
            <p className="mb-2 text-[11.5px] text-cream/45">رفض الطلب أو حجب المشتري</p>
            {order.status === 'cancelled' ? (
              <div>
                <p className="text-[12.5px] text-[#E6A3A9]">مرفوضة — {order.cancel_reason}</p>
                <form action={reopenOrder} className="mt-3">
                  <input type="hidden" name="id" value={order.id} />
                  <button className="rounded-xl border border-white/15 px-3 py-1.5 text-[11.5px] text-cream/60 hover:text-cream">رجّع الطلب</button>
                </form>
              </div>
            ) : (
              <form action={cancelOrder} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <input name="reason" required placeholder="سبب الرفض (هيوصل للمشتري)" className="field !py-2 text-[12.5px]" />
                <button className="w-full rounded-xl border border-[#8C2F39]/60 bg-[#8C2F39]/20 py-2 text-[12px] text-[#E6A3A9]">ارفض الطلب</button>
              </form>
            )}
            <form action={blockBuyer} className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <input type="hidden" name="phone" value={order.buyer_phone} />
              <input type="hidden" name="ip" value={order.buyer_ip ?? 'unknown'} />
              <input name="reason" required placeholder="سبب الحجب" className="field !py-2 text-[12.5px]" />
              <button className="w-full rounded-xl border border-white/15 py-2 text-[12px] text-cream/60 hover:text-cream">احجب المشتري (رقم + IP)</button>
            </form>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="mb-3 text-[11.5px] text-cream/45">لينك الهدية</p>
            {giftUrl ? (
              <div>
                <p dir="ltr" className="break-all rounded-xl bg-navy px-3 py-2 text-[12px] text-gold-light">{giftUrl}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <CopyButton value={giftUrl} label="انسخ اللينك" />
                  <a href={giftUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-white/15 px-3 py-1.5 text-[11.5px] text-cream/60 hover:border-gold/50 hover:text-gold-light">افتح</a>
                  <a
                    href={`https://wa.me/${order.buyer_phone.replace(/\D/g, '')}?text=${encodeURIComponent(waText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-[#2E7D5B]/50 bg-[#2E7D5B]/15 px-3 py-1.5 text-[11.5px] text-[#9BE0BE]"
                  >
                    ابعتها واتساب
                  </a>
                  <form action={regenerateLink}>
                    <input type="hidden" name="id" value={order.id} />
                    <button className="rounded-xl border border-white/15 px-3 py-1.5 text-[11.5px] text-cream/50 hover:border-[#8C2F39]/60 hover:text-[#E6A3A9]">جدّد اللينك</button>
                  </form>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] text-cream/30">هيتعمل لما تحط الحالة «مدفوع».</p>
            )}
          </div>

          <details className="group rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] text-cream/60">
              <span>تعديل الهدية</span>
              <span className="text-cream/30 transition-transform group-open:rotate-180">▾</span>
            </summary>
          <form action={updateOrder} className="mt-4">
            <input type="hidden" name="id" value={order.id} />

            <div className="space-y-3">
              <div>
                <label className="field-label">اسم اللي هتوصله</label>
                <input name="recipient_name" defaultValue={order.recipient_name} className="field !py-2.5 text-[13px]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="field-label">اسم المشتري</label>
                  <input name="buyer_name" defaultValue={order.buyer_name} className="field !py-2.5 text-[13px]" />
                </div>
                <div>
                  <label className="field-label">الموبايل</label>
                  <input name="buyer_phone" defaultValue={order.buyer_phone} dir="ltr" className="field !py-2.5 text-[13px]" />
                </div>
              </div>
              <div>
                <label className="field-label">الرسالة</label>
                <textarea name="message" defaultValue={order.message} className="field min-h-[120px] resize-none !py-2.5 text-[13px] leading-relaxed" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="field-label">الباقة</label>
                  <select name="package_id" defaultValue={order.package_id} className="field !py-2.5 text-[13px]">
                    {PACKAGES.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} — {p.price}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">وقت الفتح</label>
                  <input name="open_at" type="datetime-local" defaultValue={utcToCairoInput(order.open_at)} className="field num !py-2.5 text-[12.5px]" />
                </div>
              </div>
              <div>
                <label className="field-label">الأغنية</label>
                <select name="song_id" defaultValue={order.song_id} className="field !py-2.5 text-[13px]">
                  {SONGS.map((s) => (
                    <option key={s.id} value={s.id}>{s.title} — {s.artist}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">كلمة سر الهدية (اختياري)</label>
                <input
                  name="gift_password"
                  defaultValue={(order as unknown as { gift_password?: string | null }).gift_password ?? ''}
                  dir="ltr"
                  placeholder="سيبها فاضية = بدون قفل"
                  className="field !py-2.5 text-[13px]"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-cream/35">
                  لو حطيت كلمة سر، الصفحة بتطلبها قبل أي حاجة. ابعتِها للعميل مع اللينك عشان يبعتها لصاحب الهدية.
                </p>
              </div>
              <div>
                <label className="field-label">ملاحظات داخلية</label>
                <textarea name="admin_notes" defaultValue={order.admin_notes ?? ''} className="field min-h-[70px] resize-none !py-2.5 text-[13px]" />
              </div>
            </div>

            <button className="btn-gold mt-4 w-full !py-2.5 !text-[13px]">احفظ التعديلات</button>
          </form>
          </details>
        </div>
      </div>
    </div>
  );
}
