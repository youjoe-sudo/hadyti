import { NextRequest } from 'next/server';
import { serviceClient } from '@/lib/supabase';

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
};

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { slug: string; path?: string[] } }) {
  const rel = (params.path ?? ['index.html']).join('/');
  if (rel.includes('..') || rel.startsWith('/')) {
    return new Response('Not found', { status: 404 });
  }

  const db = serviceClient();
  const { data: order } = await db
    .from('orders')
    .select('id, gift_mode')
    .eq('gift_slug', params.slug)
    .maybeSingle();

  if (!order || order.gift_mode !== 'custom') {
    return new Response('Not found', { status: 404 });
  }

  const { data: file, error } = await db.storage.from('custom-gifts').download(`${params.slug}/${rel}`);
  if (error || !file) {
    return new Response('Not found', { status: 404 });
  }

  const ext = rel.split('.').pop()?.toLowerCase() ?? '';
  const type = TYPES[ext] ?? 'application/octet-stream';

  return new Response(await file.arrayBuffer(), {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=30',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "sandbox allow-scripts allow-popups allow-forms allow-modals; default-src 'self' data: blob:; media-src 'self' data: blob:; img-src 'self' data: blob:;",
    },
  });
}
