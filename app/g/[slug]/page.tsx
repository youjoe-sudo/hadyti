import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { serviceClient } from '@/lib/supabase';

import { getSong, listActiveSongs } from '@/lib/songs';
import { formatCairoDateTime, formatCairoDate, formatCairoTime } from '@/lib/cairo';
import { ORDER_COLS, type Order, type OrderPhoto } from '@/lib/types';
import { giftCookieName, isUnlocked } from '@/lib/giftAuth';
import { getGiftHtml } from '@/lib/giftHtml';
import { themeById, fontById, coverById } from '@/lib/giftLook';
import { occasionFromEntry } from '@/lib/occasion';
import GiftLocked from './GiftLocked';
import GiftGate from './GiftGate';
import GiftExperience from './GiftExperience';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';

type Loaded = {
  order: Order & { gift_password?: string | null; gift_font?: string | null; gift_theme?: string | null; gift_cover?: string | null };
  photos: { url: string; caption: string | null; kind: 'image' | 'video' }[];
  audioUrl: string | null;
  songTitle: string;
};

async function loadGift(slug: string): Promise<Loaded | null> {
  try {
    const db = serviceClient();
    const { data, error } = await db
      .from('orders')
      .select(`${ORDER_COLS}, gift_password, gift_font, gift_theme, gift_cover`)
      .eq('gift_slug', slug)
      .maybeSingle();
    if (error || !data) return null;
    const order = data as unknown as Order & { gift_password?: string | null };

    const { data: photoRows } = await db
      .from('order_photos')
      .select('storage_path, position, caption, kind')
      .eq('order_id', order.id)
      .order('position', { ascending: true });

    const photoList = ((photoRows ?? []) as (OrderPhoto & { caption?: string | null; kind?: string | null })[]).map((p) => ({
      url: `${BASE}/storage/v1/object/public/gift-photos/${p.storage_path}`,
      caption: p.caption ?? null,
      kind: p.kind === 'video' ? ('video' as const) : ('image' as const),
    }));
    const song = await getSong(order.song_id);
    const songPath = order.song_audio_path ?? song?.audio_path ?? null;
    const audioUrl = songPath ? `${BASE}/storage/v1/object/public/songs/${songPath}` : null;
    return { order, photos: photoList, audioUrl, songTitle: song?.title ?? '' };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const loaded = await loadGift(params.slug);
  if (!loaded) return { title: 'هدية' };
  return {
    title: `هدية لـ ${loaded.order.recipient_name}`,
    description: 'هدية رقمية من رسالة وصور وأغنية.',
    robots: { index: false, follow: false },
  };
}

export default async function GiftPage({ params }: { params: { slug: string } }) {
  const loaded = await loadGift(params.slug);
  if (!loaded) notFound();
  const { order, photos, audioUrl, songTitle } = loaded;

  // the timer comes first; the password only shows once the countdown is over
  const openAt = new Date(order.open_at).getTime();
  const locked = !order.gift_demo && Date.now() < openAt;
  const openAtLabel = formatCairoDateTime(order.open_at);

  if (locked) {
    return (
      <GiftLocked
        recipient={order.recipient_name}
        fontCls={fontById(order.gift_font).cls}
        openAtLabel={openAtLabel}
        openDateLabel={formatCairoDate(order.open_at)}
        openTimeLabel={formatCairoTime(order.open_at)}
        target={order.open_at}
        hasPassword={Boolean(order.gift_password)}
      />
    );
  }

  const cookieValue = cookies().get(giftCookieName(params.slug))?.value;
  if (!isUnlocked(params.slug, order.gift_password, cookieValue)) {
    return <GiftGate slug={params.slug} />;
  }

  // Happy New Year hero only around the holiday, not for every gift all year.
  const library = (await listActiveSongs())
    .filter((x) => x.audio_path)
    .slice(0, 6)
    .map((x) => ({ title: x.title, artist: x.artist, audio: `${BASE}/storage/v1/object/public/songs/${x.audio_path}` }));

  const occasion = occasionFromEntry((order as Order & { custom_entry?: string | null }).custom_entry);

  // an admin-written page for this one gift wins over the standard experience
  const handWritten = await getGiftHtml(order.id);
  if (handWritten) {
    return (
      <iframe
        srcDoc={handWritten}
        sandbox="allow-scripts allow-popups allow-forms allow-modals"
        className="h-screen w-screen border-0"
        title={`هدية لـ ${order.recipient_name}`}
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

  return (
    <GiftExperience
      recipient={order.recipient_name}
      buyer={order.buyer_name}
      message={order.message}
      occasion={occasion}
      library={library}
      theme={themeById(order.gift_theme)}
      cover={coverById(order.gift_cover).id}
      fontCls={fontById(order.gift_font).cls}
      photos={photos.map((p, i) => ({
        url: p.url,
        kind: p.kind,
        month:
          p.caption ??
          ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][i % 12],
      }))}
      songTitle={order.song_upload_title || songTitle}
      audioUrl={audioUrl}
    />
  );
}
