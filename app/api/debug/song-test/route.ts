import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = serviceClient();
  const out: Record<string, unknown> = {};
  const bytes = new Uint8Array(1024);
  const path = 'library/debug-probe.mp3';
  const up = await db.storage.from('songs').upload(path, bytes, { contentType: 'audio/mpeg', upsert: true });
  out.upload = up.error ? { error: up.error.message } : { ok: true, path: up.data?.path };
  const ins = await db.from('songs').insert({ id: 'debug-probe', title: 'probe', artist: '', audio_path: path, active: false, sort: 99 });
  out.insert = ins.error ? { error: ins.error.message, code: ins.error.code } : { ok: true };
  const del = await db.from('songs').delete().eq('id', 'debug-probe');
  out.delete = del.error ? { error: del.error.message } : { ok: true };
  await db.storage.from('songs').remove([path]);
  return NextResponse.json(out);
}
