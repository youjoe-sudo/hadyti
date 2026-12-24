import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { serviceClient } from '@/lib/supabase';

import { songById } from '@/lib/brand';
import { formatCairoDateTime, formatCairoDate, formatCairoTime } from '@/lib/cairo';
import type { Order, OrderPhoto } from '@/lib/types';
import GiftLocked from './GiftLocked';
import GiftExperience from './GiftExperience';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://hadyti.vercel.app';

async function loadGift(slug: string): Promise<{ order: Order; photos: string[]; audioUrl: string | null } | null> {
  try {
    const res = await fetch(`${SITE}/api/gift/${slug}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { order?: Order; photos?: string[]; audioUrl?: string | null };
    if (!json.order) return null;
    return { order: json.order, photos: json.photos ?? [], audioUrl: json.audioUrl ?? null };
  } catch {
    return null;
  }
}

async function getGift(slug: string) {
  const data = await loadGift(slug);
  return data?.order ?? null;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const order = await getGift(params.slug);
  if (!order) return { title: 'هدية' };
  return {
    title: `هدية لـ ${order.recipient_name}`,
    description: `هدية من ${order.buyer_name} — تفتح ${formatCairoDateTime(order.open_at)}`,
    robots: { index: false, follow: false },
  };
}

export default async function GiftPage({ params }: { params: { slug: string } }) {
  const loaded = await loadGift(params.slug);
  if (!loaded) notFound();
  const { order } = loaded;

  const openAt = new Date(order.open_at).getTime();
  const locked = !order.gift_demo && Date.now() < openAt;
  const openAtLabel = formatCairoDateTime(order.open_at);

  if (locked) {
    return (
      <GiftLocked
        recipient={order.recipient_name}
        buyer={order.buyer_name}
        openAtLabel={openAtLabel}
        openDateLabel={formatCairoDate(order.open_at)}
        openTimeLabel={formatCairoTime(order.open_at)}
        target={order.open_at}
      />
    );
  }

  const custom = (order as Order & { gift_mode?: string }).gift_mode === 'custom';
  if (custom) {
    const entry = (order as Order & { custom_entry?: string | null }).custom_entry ?? 'index.html';
    return (
      <iframe
        src={`/api/custom/${order.gift_slug}/${entry}`}
        sandbox="allow-scripts allow-popups allow-forms allow-modals"
        className="h-screen w-screen border-0"
        title={`هدية لـ ${order.recipient_name}`}
      />
    );
  }

  const photos = loaded.photos;

  const song = songById(order.song_id);
  const audioUrl = loaded.audioUrl;

  const monthFmt = new Intl.DateTimeFormat('ar-EG', { month: 'long' });
  const openD = new Date(order.open_at);
  const photosWithMonths = photos.map((url, i) => ({
    url,
    month: monthFmt.format(new Date(openD.getFullYear(), openD.getMonth() - (photos.length - 1 - i), 1)),
  }));

  // best-effort open log, never in the read path
  const db = serviceClient();
  void db
    .from('orders')
    .update({
      gift_opened_at: order.gift_opened_at ?? new Date().toISOString(),
      gift_open_count: (order as Order & { gift_open_count?: number }).gift_open_count ?? 1,
    })
    .eq('id', order.id)
    .then(() => null, () => null);

  return (
    <GiftExperience
      recipient={order.recipient_name}
      buyer={order.buyer_name}
      message={order.message}
      photos={photosWithMonths}
      songTitle={song?.title ?? 'أغنية'}
      songArtist={song?.artist ?? ''}
      audioUrl={audioUrl}
    />
  );
}
