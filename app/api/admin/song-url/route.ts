import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getAdminUser } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const EXTS: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  webm: 'audio/webm',
  opus: 'audio/opus',
};

function slugFor(title: string) {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  return `${base || 'song'}-${randomUUID().replace(/-/g, '').slice(0, 6)}`;
}

export async function POST(req: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: { title?: string; ext?: string; id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  const ext = String(body.ext ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4);
  const contentType = EXTS[ext];
  if (!contentType) return NextResponse.json({ error: 'bad type' }, { status: 400 });

  const existing = String(body.id ?? '').trim();
  const id = existing && /^[a-z0-9-]{2,40}$/.test(existing) ? existing : slugFor(String(body.title ?? ''));
  const path = `library/${id}.${ext}`;

  const db = serviceClient();
  const { data, error } = await db.storage.from('songs').createSignedUploadUrl(path, { upsert: true });
  if (error || !data) {
    console.error('admin song url', error);
    return NextResponse.json({ error: 'upload url failed' }, { status: 500 });
  }
  return NextResponse.json({ signedUrl: data.signedUrl, path, id, contentType });
}
