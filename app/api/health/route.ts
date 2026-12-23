import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  let host = '';
  try {
    host = new URL(raw).host;
  } catch {
    host = `invalid:${raw.slice(0, 40)}`;
  }
  const out: Record<string, unknown> = { host, build: 'h2' };
  try {
    const db = serviceClient();
    const { data: order, error } = await db.from('orders').select('*').eq('gift_slug', 'demo-sara').maybeSingle();
    out.orderErr = error?.message ?? null;
    out.keys = order ? Object.keys(order as object).sort() : null;
    if (order) {
      const { data: photos, error: pe } = await db.from('order_photos').select('*').eq('order_id', (order as { id: string }).id);
      out.photos = photos?.length ?? -1;
      out.photoErr = pe?.message ?? null;
    }
  } catch (e) {
    out.throw = e instanceof Error ? e.message : 'unknown';
  }
  return NextResponse.json(out);
}
