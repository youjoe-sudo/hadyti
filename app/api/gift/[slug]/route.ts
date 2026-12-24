import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { serviceClient } from '@/lib/supabase';
import { ORDER_COLS, type Order, type  OrderPhoto } from '@/lib/types';
import { giftCookieName, isUnlocked } from '@/lib/giftAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const db = serviceClient();
  const { data, error } = await db
    .from('orders')
    .select(`${ORDER_COLS}, gift_password`)
    .eq('gift_slug', params.slug)
    .maybeSingle();
  if (error || !data) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const row = data as unknown as Order & { gift_password?: string | null };
  if (!isUnlocked(params.slug, row.gift_password, cookies().get(giftCookieName(params.slug))?.value)) {
    return NextResponse.json({ error: 'locked' }, { status: 401 });
  }

  const order = row as Order;
  const { data: photoRows } = await db
    .from('order_photos')
    .select('storage_path, position')
    .eq('order_id', order.id)
    .order('position', { ascending: true });

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';
  const photos = ((photoRows ?? []) as OrderPhoto[]).map(
    (p) => `${base}/storage/v1/object/public/gift-photos/${p.storage_path}`
  );

  return NextResponse.json({
    order,
    photos,
    audioUrl: order.song_audio_path ? `${base}/storage/v1/object/public/songs/${order.song_audio_path}` : null,
  });
}
