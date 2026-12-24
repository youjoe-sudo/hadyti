import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const BUCKET = 'gift-photos';
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PHOTOS = 6;

const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';

async function orderByToken(token: string) {
  const db = serviceClient();
  const { data } = await db
    .from('orders')
    .select('id, code, recipient_name, status')
    .eq('photo_token', token)
    .maybeSingle();
  return data as { id: string; code: string; recipient_name: string; status: string } | null;
}

function publicUrl(path: string) {
  return `${BASE}/storage/v1/object/public/${BUCKET}/${path}`;
}

export async function GET(_req: Request, { params }: { params: { token: string } }) {
  const order = await orderByToken(params.token);
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const db = serviceClient();
  const { data } = await db
    .from('order_photos')
    .select('id, storage_path, position')
    .eq('order_id', order.id)
    .order('position', { ascending: true });
  const photos = (data ?? []).map((p: { id: string; storage_path: string; position: number }) => ({
    id: p.id,
    url: publicUrl(p.storage_path),
    position: p.position,
  }));
  return NextResponse.json({ photos, recipient: order.recipient_name, code: order.code });
}

export async function POST(req: Request, { params }: { params: { token: string } }) {
  const order = await orderByToken(params.token);
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const form = await req.formData();
  const files = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return NextResponse.json({ error: 'empty' }, { status: 400 });

  const db = serviceClient();
  const { data: existing } = await db.from('order_photos').select('id, position').eq('order_id', order.id);
  let count = existing?.length ?? 0;
  let position = (existing ?? []).reduce((m, p) => Math.max(m, (p.position ?? 0) + 1), 0);

  const added: { id: string; url: string; position: number }[] = [];
  for (const file of files) {
    if (count >= MAX_PHOTOS) break;
    if (!file.type.startsWith('image/') || file.size > MAX_BYTES) continue;
    const ext = file.type === 'image/png' ? 'png' : 'jpg';
    const path = `${order.id}/${randomUUID()}.${ext}`;
    const up = await db.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) continue;
    const { data: row } = await db
      .from('order_photos')
      .insert({ order_id: order.id, storage_path: path, position })
      .select('id, position')
      .single();
    if (row) added.push({ id: row.id as string, url: publicUrl(path), position: row.position as number });
    position += 1;
    count += 1;
  }

  return NextResponse.json({ added, count });
}

export async function DELETE(req: Request, { params }: { params: { token: string } }) {
  const order = await orderByToken(params.token);
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!id) return NextResponse.json({ error: 'bad' }, { status: 400 });

  const db = serviceClient();
  const { data: row } = await db
    .from('order_photos')
    .select('id, storage_path')
    .eq('id', id)
    .eq('order_id', order.id)
    .maybeSingle();
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  await db.storage.from(BUCKET).remove([row.storage_path as string]);
  await db.from('order_photos').delete().eq('id', id);
  return NextResponse.json({ ok: true });
}
