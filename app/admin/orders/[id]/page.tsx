import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { signedUrl } from '@/lib/storage';
import { BRAND, PACKAGES, SONGS, STATUS_FLOW, STATUS_META, packageById } from '@/lib/brand';
import { egp } from '@/lib/format';
import { formatCairoDateTime, utcToCairoInput } from '@/lib/cairo';
import { blockBuyer, cancelOrder, regenerateLink, reopenOrder, saveGiftHtml, setStatus, updateOrder } from '../../actions';
import { getGiftHtml } from '@/lib/giftHtml';
import { getSong } from '@/lib/songs';
import { buildDefaultGiftHtml } from '@/lib/defaultGiftHtml';
import { OCCASION_COPY, occasionFromEntry } from '@/lib/occasion';
import CopyButton from '@/components/CopyButton';
import AdminSubmit from '@/components/AdminSubmit';
import SongUpload from '@/components/SongUpload';
import { ORDER_COLS, type Order, type  OrderPhoto } from '@/lib/types';
import CodeArea from '@/components/CodeArea';
import { currentSiteUrl } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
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
  const siteUrl = currentSiteUrl();
  const giftHtml = await getGiftHtml(order.id);
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const publicPhotos = ((photoRows ?? []) as OrderPhoto[]).map((p) => `${baseUrl}/storage/v1/object/public/gift-photos/${p.storage_path}`);
  const starterSong = await getSong(order.song_id);
  const starterSongPath = order.song_audio_path ?? starterSong?.audio_path ?? null;
  const starterHtml = buildDefaultGiftHtml({
    recipient: order.recipient_name,
    message: order.message ?? '',
    occasionTitle: OCCASION_COPY[occasionFromEntry((order as Order & { custom_entry?: string | null }).custom_entry)].title,
    photos: publicPhotos,
    audioUrl: starterSongPath ? `${baseUrl}/storage/v1/object/public/songs/${starterSongPath}` : null,
    songTitle: starterSong?.title ?? '',
  });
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
          <span dir="ltr" className="ltrnum num text-[13px] text-gold-light">{order.code}</span>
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
            <p className="text-[13px] leading-relaxed text-cream/45">
              الرسالة خاصة — بتظهر في الهدية بس، ومش بتتعرض هنا للفريق.
            </p>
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

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="text-[12.5px] text-cream/60">
              الصور: <span className="num text-cream">{photos.length}</span>
              {photos.length === 0 ? ' — لسه مرفوعة' : ' — مرفوعة من العميل'}
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-cream/35">
              صور الهدية خاصة. العميل بيرفعها من اللينك الخاص بتاعه، ومش بتظهر هنا للفريق — بتظهر بس في الهدية نفسها.
            </p>
          </div>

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
            <SongUpload orderId={order.id} />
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
                  <AdminSubmit
                    className={`rounded-xl border px-3 py-2 text-[12px] transition-colors ${
                      order.status === s.id ? 'border-gold bg-gold text-navy font-semibold' : 'border-white/15 text-cream/60 hover:border-gold/50 hover:text-gold-light'
                    }`}
                  >
                    {s.short}
                  </AdminSubmit>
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
                  <AdminSubmit className="rounded-xl border border-white/15 px-3 py-1.5 text-[11.5px] text-cream/60 hover:text-cream">رجّع الطلب</AdminSubmit>
                </form>
              </div>
            ) : (
              <form action={cancelOrder} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <input name="reason" required placeholder="سبب الرفض (هيوصل للمشتري)" className="field !py-2 text-[12.5px]" />
                <AdminSubmit className="w-full rounded-xl border border-[#8C2F39]/60 bg-[#8C2F39]/20 py-2 text-[12px] text-[#E6A3A9]">ارفض الطلب</AdminSubmit>
              </form>
            )}
            <form action={blockBuyer} className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <input type="hidden" name="phone" value={order.buyer_phone} />
              <input type="hidden" name="ip" value={order.buyer_ip ?? 'unknown'} />
              <input name="reason" required placeholder="سبب الحجب" className="field !py-2 text-[12.5px]" />
              <AdminSubmit className="w-full rounded-xl border border-white/15 py-2 text-[12px] text-cream/60 hover:text-cream">احجب المشتري (رقم + IP)</AdminSubmit>
            </form>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="mb-3 text-[11.5px] text-cream/45">لينك الهدية</p>
              <p className="mb-3 text-[11px] leading-relaxed text-cream/30">اللينك ده للعميل — اللي بيبعته لصاحب الهدية هو العميل نفسه، إحنا مش بنبعته للمستلم.</p>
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
                    <AdminSubmit className="rounded-xl border border-white/15 px-3 py-1.5 text-[11.5px] text-cream/50 hover:border-[#8C2F39]/60 hover:text-[#E6A3A9]">جدّد اللينك</AdminSubmit>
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
              <div className="rounded-xl border border-white/10 bg-navy/30 px-3 py-2.5">
                <p className="text-[11.5px] text-cream/45">الرسالة مخفية عن الفريق، ومش بتتعدل من هنا.</p>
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
                <label className="field-label">المناسبة</label>
                <select
                  name="occasion"
                  defaultValue={((order as unknown as { custom_entry?: string | null }).custom_entry ?? '') === 'occasion:birthday' ? 'birthday' : 'newyear'}
                  className="field !py-2.5 text-[13px]"
                >
                  <option value="newyear">رأس سنة — Happy New Year</option>
                  <option value="birthday">عيد ميلاد — Happy Birthday</option>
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

            <AdminSubmit className="btn-gold mt-4 w-full !py-2.5 !text-[13px]">احفظ التعديلات</AdminSubmit>
          </form>
          </details>

        {/* code editor for this one gift */}
        <div className="mt-6">
          <details open={Boolean(giftHtml)} className="rounded-2xl border border-white/10 bg-navy-soft/30 p-4">
            <summary className="cursor-pointer text-[13px] font-semibold text-cream">كود الهدية (HTML) — تعدّل صفحة الهدية دي لوحدها</summary>
            <p className="mt-2 text-[11.5px] leading-relaxed text-cream/40">
              الكود اللي هنا هو اللي بيتعرض على صفحة الهدية دي بدل الصفحة العادية. لو مفيش كود محفوظ، المحرر مليان بنسخة من الصفحة الحالية تعدّل عليها.
            </p>
            <form action={saveGiftHtml} className="mt-3">
              <input type="hidden" name="id" value={order.id} />
              <div className="mt-3">
                <CodeArea name="custom_html" defaultValue={giftHtml ?? starterHtml} />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <AdminSubmit className="btn-gold !py-2.5 !text-[12.5px]">احفظ الكود</AdminSubmit>
                <a href={giftUrl ?? '#'} target="_blank" rel="noreferrer" className="text-[12px] text-gold-light hover:underline">
                  شوف الهدية
                </a>
                <Link href={`/admin/orders/${order.id}/code`} className="text-[12px] text-gold-light hover:underline">
                  افتح المحرر بملء الصفحة ↗
                </Link>
              </div>
            </form>
          </details>
        </div>
        </div>
      </div>
    </div>
  );
}
