import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { saveGiftHtml } from '../../../actions';
import { getGiftHtml } from '@/lib/giftHtml';
import { getSong } from '@/lib/songs';
import { buildDefaultGiftHtml } from '@/lib/defaultGiftHtml';
import { OCCASION_COPY, occasionFromEntry } from '@/lib/occasion';
import AdminSubmit from '@/components/AdminSubmit';
import CodeArea from '@/components/CodeArea';
import { ORDER_COLS, type Order } from '@/lib/types';
import { currentSiteUrl } from '@/lib/siteUrl';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'كود الهدية', robots: { index: false, follow: false } };

export default async function GiftCodePage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const { data } = await db.from('orders').select(ORDER_COLS).eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const order = data as Order;
  const html = await getGiftHtml(order.id);
  const siteUrl = currentSiteUrl();
  const giftUrl = order.gift_slug ? `${siteUrl}/g/${order.gift_slug}` : null;

  const { data: photoRows } = await db
    .from('order_photos')
    .select('storage_path, position')
    .eq('order_id', order.id)
    .order('position', { ascending: true });
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const photoUrls = ((photoRows ?? []) as { storage_path: string }[]).map((p) => `${base}/storage/v1/object/public/gift-photos/${p.storage_path}`);
  const song = await getSong(order.song_id);
  const songPath = order.song_audio_path ?? song?.audio_path ?? null;
  const audioUrl = songPath ? `${base}/storage/v1/object/public/songs/${songPath}` : null;
  const occasion = occasionFromEntry((order as Order & { custom_entry?: string | null }).custom_entry);

  // no saved code yet: start them from an editable copy of the current gift page
  const starter = buildDefaultGiftHtml({
    recipient: order.recipient_name,
    message: order.message ?? '',
    occasionTitle: OCCASION_COPY[occasion].title,
    photos: photoUrls,
    audioUrl,
    songTitle: song?.title ?? '',
  });
  const initial = html ?? starter;

  return (
    <div className="container-x pb-16 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/admin/orders/${order.id}`} className="text-[12px] text-gold-light hover:underline">
            ← رجوع للطلب
          </Link>
          <h1 className="mt-2 font-display text-[24px] font-semibold text-cream">كود الهدية — {order.code}</h1>
          <p className="mt-1 text-[12.5px] text-cream/45">
            {order.recipient_name} ·{' '}
            {html
              ? 'ده الكود المحفوظ، وصفحة الهدية بتعرضه بدل الصفحة العادية.'
              : 'مفيش كود محفوظ — المحرر مليان بنسخة من صفحة الهدية الحالية. عدّلها واحفظ، وأول ما تحفظ هيبقى ده اللي بيتعرض.'}
          </p>
        </div>
        {giftUrl && (
          <a href={giftUrl} target="_blank" rel="noreferrer" className="btn-ghost !py-2 !text-[12px]">
            شوف الهدية ↗
          </a>
        )}
      </div>

      <form action={saveGiftHtml} className="mt-5">
        <input type="hidden" name="id" value={order.id} />
        <CodeArea name="custom_html" defaultValue={initial} />
        <div className="mt-4 flex items-center gap-3">
          <AdminSubmit className="btn-gold !py-2.5 !text-[13px]">احفظ الكود</AdminSubmit>
          <span className="text-[11.5px] text-cream/35">الحفظ بيأثر على صفحة الهدية دي لوحدها.</span>
        </div>
      </form>
    </div>
  );
}
