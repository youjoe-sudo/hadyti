import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const env = {
    url: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    anon: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    service: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    admin: Boolean(process.env.ADMIN_EMAIL),
    site: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
  };
  const out: Record<string, unknown> = { env };
  try {
    const db = serviceClient();
    const { data, error } = await db.from('order_photos').select('storage_path').limit(1);
    out.db = error ? `err:${error.message}` : `ok:${data?.length ?? 0}`;
    const { data: signed, error: se } = await db.storage.from('songs').createSignedUrl('demo-theme.mp3', 60);
    out.sign = se ? `err:${se.message}` : `ok:${Boolean(signed?.signedUrl)}`;
    const { data: pub } = db.storage.from('gift-photos').getPublicUrl('x/1.jpg');
    out.pub = Boolean(pub?.publicUrl);
  } catch (e) {
    out.throw = e instanceof Error ? e.message : 'unknown';
  }
  return NextResponse.json(out);
}
