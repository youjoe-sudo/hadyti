import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { getAdminUser } from '@/lib/admin';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const me = await getAdminUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const db = serviceClient();
  const [{ data }, { data: ticket }] = await Promise.all([
    db.from('ticket_messages').select('id, author, body, created_at').eq('ticket_id', params.id).order('created_at', { ascending: true }),
    db.from('tickets').select('status').eq('id', params.id).maybeSingle(),
  ]);
  return NextResponse.json({ messages: data ?? [], status: (ticket as { status?: string } | null)?.status ?? 'open' });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const me = await getAdminUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body = '';
  try {
    body = String(((await req.json()) as { body?: string }).body ?? '').trim();
  } catch {
    body = '';
  }
  if (!body) return NextResponse.json({ error: 'empty' }, { status: 400 });
  if (body.length > 1500) return NextResponse.json({ error: 'long' }, { status: 400 });

  const db = serviceClient();
  const { data: ticket } = await db.from('tickets').select('unread_for_buyer').eq('id', params.id).maybeSingle();
  const { data, error } = await db
    .from('ticket_messages')
    .insert({ ticket_id: params.id, author: 'admin', body })
    .select('id, author, body, created_at')
    .single();
  if (error) return NextResponse.json({ error: 'insert' }, { status: 500 });

  await db
    .from('tickets')
    .update({
      unread_for_buyer: ((ticket as { unread_for_buyer?: number } | null)?.unread_for_buyer ?? 0) + 1,
      unread_for_admin: 0,
      last_message_at: new Date().toISOString(),
    })
    .eq('id', params.id);

  return NextResponse.json({ message: data });
}
