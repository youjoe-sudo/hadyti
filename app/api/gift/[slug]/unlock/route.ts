import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { giftCookieName, giftToken, passwordMatches } from '@/lib/giftAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const db = serviceClient();
  const { data, error } = await db
    .from('orders')
    .select('gift_slug, gift_password')
    .eq('gift_slug', params.slug)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });

  const password = (data as { gift_password: string | null }).gift_password;
  if (!password) return NextResponse.json({ ok: true, open: true });

  let body: { password?: string } = {};
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    body = {};
  }
  const attempt = String(body.password ?? '');
  if (!attempt) return NextResponse.json({ ok: false, error: 'empty' }, { status: 400 });

  if (!passwordMatches(attempt, password)) {
    return NextResponse.json({ ok: false, error: 'wrong' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(giftCookieName(params.slug), giftToken(params.slug, password), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 60,
    secure: true,
  });
  return res;
}
