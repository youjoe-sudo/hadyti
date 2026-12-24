import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const EXTS: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  mp4: 'audio/mp4',
  webm: 'audio/webm',
  opus: 'audio/opus',
};

export async function POST(req: Request) {
  let body: { draft?: string; ext?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  const draft = String(body.draft ?? '').toLowerCase();
  const ext = String(body.ext ?? '').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 4);

  if (!/^[0-9a-f]{32}$/.test(draft)) return NextResponse.json({ error: 'bad draft' }, { status: 400 });
  const contentType = EXTS[ext];
  if (!contentType) return NextResponse.json({ error: 'bad type' }, { status: 400 });

  const db = serviceClient();
  const path = `drafts/${draft}.${ext}`;
  const { data, error } = await db.storage.from('songs').createSignedUploadUrl(path, { upsert: true });
  if (error || !data) {
    console.error('song upload url', error);
    return NextResponse.json({ error: 'upload url failed' }, { status: 500 });
  }
  return NextResponse.json({ signedUrl: data.signedUrl, path, contentType });
}
