import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token') ?? '';
  const db = serviceClient();
  const t = await db.from('tickets').select('*').eq('access_token', token).maybeSingle();
  const id = (t.data as { id?: string } | null)?.id;
  const m = id
    ? await db.from('ticket_messages').select('*').eq('ticket_id', id).order('created_at', { ascending: true })
    : { data: null, error: null };
  return NextResponse.json({
    ticketId: id,
    ticketErr: t.error?.message ?? null,
    msgCount: Array.isArray(m.data) ? m.data.length : null,
    msgErr: (m.error as { message?: string } | null)?.message ?? null,
    envUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL || '').slice(0, 45),
    keyLen: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').length,
    keyHead: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').slice(0, 12),
  });
}
