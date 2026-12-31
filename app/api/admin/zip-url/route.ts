import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const MAX = 60 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: { slug?: string; name?: string; size?: number } = {};
  try {
    body = (await req.json()) as { slug?: string; name?: string; size?: number };
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  const slug = String(body.slug ?? '').replace(/[^a-zA-Z0-9-]/g, '');
  const size = Number(body.size ?? 0);
  if (!slug) return NextResponse.json({ error: 'bad slug' }, { status: 400 });
  if (size > MAX) return NextResponse.json({ error: 'too big' }, { status: 413 });

  const db = serviceClient();
  const path = `zips/${slug}-${Date.now()}.zip`;
  const { data, error } = await db.storage.from('custom-gifts').createSignedUploadUrl(path, { upsert: true });
  if (error || !data) {
    console.error('zip upload url', error);
    return NextResponse.json({ error: 'upload url failed' }, { status: 500 });
  }
  return NextResponse.json({ signedUrl: data.signedUrl, path });
}
