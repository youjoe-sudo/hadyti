import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function ticketByToken(token: string) {
  const db = serviceClient();
  const { data } = await db.from('tickets').select('id, status, unread_for_admin').eq('access_token', token).maybeSingle();
  return data as { id: string; status: string; unread_for_admin: number | null } | null;
}

export async function GET(_req: Request, { params }: { params: { token: string } }) {
  const ticket = await ticketByToken(params.token);
  if (!ticket) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const db = serviceClient();
  const { data } = await db
    .from('ticket_messages')
    .select('id, author, body, created_at')
    .eq('ticket_id', ticket.id)
    .order('created_at', { ascending: true });
  return NextResponse.json({ messages: data ?? [], status: ticket.status });
}

export async function POST(req: Request, { params }: { params: { token: string } }) {
  const ticket = await ticketByToken(params.token);
  if (!ticket) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (ticket.status !== 'open') return NextResponse.json({ error: 'closed' }, { status: 409 });

  let body = '';
  try {
    body = String(((await req.json()) as { body?: string }).body ?? '').trim();
  } catch {
    body = '';
  }
  if (!body) return NextResponse.json({ error: 'empty' }, { status: 400 });
  if (body.length > 1500) return NextResponse.json({ error: 'long' }, { status: 400 });

  const db = serviceClient();
  const { data, error } = await db
    .from('ticket_messages')
    .insert({ ticket_id: ticket.id, author: 'buyer', body })
    .select('id, author, body, created_at')
    .single();
  if (error) return NextResponse.json({ error: 'insert' }, { status: 500 });

  await db
    .from('tickets')
    .update({ unread_for_admin: (ticket.unread_for_admin ?? 0) + 1, last_message_at: new Date().toISOString() })
    .eq('id', ticket.id);

  return NextResponse.json({ message: data });
}
