import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let id = '';
  try {
    const body = (await req.json()) as { id?: string };
    id = String(body.id ?? '');
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'bad id' }, { status: 400 });

  const db = serviceClient();
  const path = `${id}-${Date.now().toString(36)}.mp3`;
  const { data, error } = await db.storage.from('songs').createSignedUploadUrl(path, { upsert: true });
  if (error || !data) {
    console.error('signed upload url', error);
    return NextResponse.json({ error: 'upload url failed' }, { status: 500 });
  }
  return NextResponse.json({ signedUrl: data.signedUrl, token: data.token, path });
}
