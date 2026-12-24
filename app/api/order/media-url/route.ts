import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const MAX_ITEMS = 24;

export async function POST(req: Request) {
  let body: { token?: string; index?: number; ext?: string; kind?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  const token = String(body.token ?? '');
  const index = Number(body.index ?? -1);
  const kind = body.kind === 'video' ? 'video' : 'image';
  const ext = kind === 'video' ? 'mp4' : String(body.ext ?? 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg';

  if (!/^[0-9a-f]{32}$/i.test(token)) return NextResponse.json({ error: 'bad token' }, { status: 400 });
  if (!Number.isInteger(index) || index < 0 || index >= MAX_ITEMS) {
    return NextResponse.json({ error: 'bad index' }, { status: 400 });
  }

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, status').eq('photo_token', token).maybeSingle();
  const orderId = (order as { id?: string; status?: string } | null)?.id;
  if (!orderId) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const path = `${orderId}/m${index}.${ext}`;
  const contentType = kind === 'video' ? 'video/mp4' : `image/${ext === 'png' ? 'png' : 'jpeg'}`;
  const { data, error } = await db.storage.from('gift-photos').createSignedUploadUrl(path, { upsert: true });
  if (error || !data) {
    console.error('media upload url', error);
    return NextResponse.json({ error: 'upload url failed' }, { status: 500 });
  }
  return NextResponse.json({ signedUrl: data.signedUrl, path, contentType });
}
