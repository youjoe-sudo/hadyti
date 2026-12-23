import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { serviceClient } from '@/lib/supabase';

import { songById } from '@/lib/brand';
import { formatCairoDateTime, formatCairoDate, formatCairoTime } from '@/lib/cairo';
import type { Order, OrderPhoto } from '@/lib/types';
import GiftLocked from './GiftLocked';
import GiftExperience from './GiftExperience';

export const dynamic = 'force-dynamic';

async function getGift(slug: string) {
  const db = serviceClient();
  const { data } = await db.from('orders').select('*').eq('gift_slug', slug).maybeSingle();
  if (!data) return null;
  return data as Order;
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
  const order = await getGift(params.slug);
  if (!order) notFound();

  const openAt = new Date(order.open_at).getTime();
  const locked = Date.now() < openAt;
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

  const db = serviceClient();

  const { data: photoRows, error: photosError } = await db
    .from('order_photos')
    .select('*')
    .eq('order_id', order.id)
    .order('position', { ascending: true });

  const debug = {
    build: 'v9',
    id: order.id,
    mode: (order as Order & { gift_mode?: string }).gift_mode ?? null,
    song: order.song_audio_path,
    photos: photoRows?.length ?? -1,
    err: photosError?.message ?? null,
  };

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';
  const photos = ((photoRows ?? []) as OrderPhoto[]).map(
    (p) => `${base}/storage/v1/object/public/gift-photos/${p.storage_path}`
  );

  const song = songById(order.song_id);
  const audioUrl = order.song_audio_path
    ? `${base}/storage/v1/object/public/songs/${order.song_audio_path}`
    : null;

  // best-effort open log, never in the read path
  void db
    .from('orders')
    .update({
      gift_opened_at: order.gift_opened_at ?? new Date().toISOString(),
      gift_open_count: (order as Order & { gift_open_count?: number }).gift_open_count ?? 1,
    })
    .eq('id', order.id)
    .then(() => null, () => null);

  return (
    <>
    <div data-debug={JSON.stringify(debug)} hidden />
    <GiftExperience
      recipient={order.recipient_name}
      buyer={order.buyer_name}
      message={order.message}
      photos={photos}
      songTitle={song?.title ?? 'أغنية'}
      songArtist={song?.artist ?? ''}
      audioUrl={audioUrl}
      openAtLabel={openAtLabel}
    />
    </>
  );
}
