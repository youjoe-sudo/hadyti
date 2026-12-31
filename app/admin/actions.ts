'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { randomUUID } from 'crypto';
import { authClient, serviceClient } from '@/lib/supabase';
import { cairoWallTimeToUtc } from '@/lib/cairo';
import { packageById, songById, type OrderStatus } from '@/lib/brand';
import { getAdminUser } from '@/lib/admin';
import { saveGiftHtmlFile } from '@/lib/giftHtml';
import { occasionEntry } from '@/lib/occasion';
import { currentSiteUrl } from '@/lib/siteUrl';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? '';

export async function requestCode(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (email !== ADMIN_EMAIL.toLowerCase()) return { error: 'الإيميل ده مش إيميل الإدارة.' };
  const supabase = authClient();
  const siteUrl = currentSiteUrl();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl}/auth/confirm` },
  });
  if (error) {
    console.error('otp error', error);
    if (error.status === 429 || /rate/i.test(error.message)) {
      return { error: 'بعتنا كود قريب — استنى دقيقة وجرب تاني.' };
    }
    return { error: 'مش قادرين نبعت الكود دلوقتي.' };
  }
  return { ok: true };
}

export async function loginWithPassword(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (email !== ADMIN_EMAIL.toLowerCase()) return { error: 'الإيميل ده مش إيميل الإدارة.' };
  if (!password) return { error: 'اكتب الباسورد.' };
  const supabase = authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'الإيميل أو الباسورد غلط.' };
  redirect('/admin');
}

export async function verifyCode(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const token = String(formData.get('token') ?? '').trim();
  if (!/^\d{6}$/.test(token)) return { error: 'الكود ٦ أرقام.' };
  const supabase = authClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) return { error: 'الكود غلط أو انتهت صلاحيته.' };
  redirect('/admin');
}

export async function changeAdminPassword(formData: FormData) {
  const me = await getAdminUser();
  if (!me) redirect('/admin/login');
  const current = String(formData.get('current_password') ?? '');
  const next = String(formData.get('new_password') ?? '');
  const email = (me as { email?: string }).email ?? ADMIN_EMAIL;
  if (next.length < 8) redirect('/admin/settings?pw=short');
  if (!current) redirect('/admin/settings?pw=wrong');
  const supabase = authClient();
  const check = await supabase.auth.signInWithPassword({ email, password: current });
  if (check.error) redirect('/admin/settings?pw=wrong');
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    console.error('change password', error.message);
    redirect('/admin/settings?pw=fail');
  }
  redirect('/admin/settings?pw=ok');
}

export async function signOut() {
  const supabase = authClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

async function guard() {
  const user = await getAdminUser();
  if (!user) throw new Error('unauthorized');
}

function newSlug() {
  return randomUUID().replace(/-/g, '').slice(0, 12);
}

export async function setStatus(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const status = String(formData.get('status')) as OrderStatus;
  const db = serviceClient();

  const { data: order } = await db.from('orders').select('id, gift_slug, paid_at, delivered_at').eq('id', id).single();
  if (!order) return;

  const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() };

  if (status === 'paid') {
    patch.paid_at = order.paid_at ?? new Date().toISOString();
    if (!order.gift_slug) patch.gift_slug = newSlug();
  }
  if (status === 'delivered') {
    patch.delivered_at = new Date().toISOString();
    if (!order.gift_slug) patch.gift_slug = newSlug();
  }

  await db.from('orders').update(patch).eq('id', id);
  revalidatePath('/admin');
  revalidatePath('/support');
  revalidatePath(`/admin/orders/${id}`);
}

export async function saveGiftHtml(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const html = String(formData.get('custom_html') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id) || html.length > 400000) return;
  await saveGiftHtmlFile(id, html.trim());
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath('/admin');
}

export async function regenerateLink(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const db = serviceClient();
  await db.from('orders').update({ gift_slug: newSlug(), updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath(`/admin/orders/${id}`);
}

export async function updateOrder(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const db = serviceClient();

  const recipient = String(formData.get('recipient_name') ?? '').trim();
  const buyer = String(formData.get('buyer_name') ?? '').trim();
  const phone = String(formData.get('buyer_phone') ?? '').trim();
  const messageRaw = formData.get('message');
  const message = messageRaw === null ? null : String(messageRaw).trim();
  const songId = String(formData.get('song_id') ?? '').trim();
  const packageId = String(formData.get('package_id') ?? '').trim();
  const openAtRaw = String(formData.get('open_at') ?? '').trim();
  const notes = String(formData.get('admin_notes') ?? '').trim();
  const giftPassword = String(formData.get('gift_password') ?? '').trim();

  const openAt = cairoWallTimeToUtc(openAtRaw);
  if (!recipient) return;

  // never drop a save because one field didn't validate: keep what the order
  // already had and always write the password and the occasion
  const { data: existing } = await db
    .from('orders')
    .select('song_id, package_id, open_at, gift_mode, custom_entry')
    .eq('id', id)
    .maybeSingle();
  const row = existing as { song_id?: string; package_id?: string; open_at?: string; gift_mode?: string; custom_entry?: string } | null;

  const nextSong = songById(songId) ? songId : row?.song_id ?? songId;
  const pkg = packageById(packageId) ?? packageById(row?.package_id ?? '');
  const nextOpen = Number.isNaN(openAt.getTime()) ? row?.open_at ?? new Date().toISOString() : openAt.toISOString();
  const occasionRaw = String(formData.get('occasion') ?? '').trim();
  const keepCustomEntry = row?.gift_mode === 'custom';

  await db
    .from('orders')
    .update({
      recipient_name: recipient,
      buyer_name: buyer,
      buyer_phone: phone,
      ...(message ? { message } : {}),
      song_id: nextSong,
      ...(pkg ? { package_id: pkg.id, amount: pkg.price } : {}),
      open_at: nextOpen,
      admin_notes: notes || null,
      gift_password: giftPassword || null,
      ...(keepCustomEntry ? {} : { custom_entry: occasionEntry(occasionRaw === 'birthday' ? 'birthday' : 'newyear') }),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  revalidatePath(`/admin/orders/${id}`);
  revalidatePath('/admin');
}

export async function uploadSong(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const file = formData.get('audio');
  if (!(file instanceof File) || file.size === 0) return;
  if (file.size > 15 * 1024 * 1024) return;
  const db = serviceClient();
  const path = `${id}.mp3`;
  const up = await db.storage.from('songs').upload(path, file, { contentType: file.type || 'audio/mpeg', upsert: true });
  if (up.error) {
    console.error('song upload', up.error);
    return;
  }
  await db.from('orders').update({ song_audio_path: path, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath(`/admin/orders/${id}`);
}

export async function saveSongPath(id: string, path: string): Promise<{ ok: boolean }> {
  await guard();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !path.startsWith(`${id}-`)) return { ok: false };
  const db = serviceClient();

  const { data: current } = await db.from('orders').select('song_audio_path').eq('id', id).maybeSingle();
  const previous = (current as { song_audio_path?: string | null } | null)?.song_audio_path ?? null;

  const { error } = await db
    .from('orders')
    .update({ song_audio_path: path, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) {
    console.error('save song path', error);
    return { ok: false };
  }

  // remove every older file for this order so a replacement never leaves two
  const { data: files } = await db.storage.from('songs').list('', { limit: 1000, search: id });
  const stale = (files ?? [])
    .map((f) => f.name)
    .filter((name) => name.startsWith(id) && name !== path);
  if (previous && previous !== path && !stale.includes(previous)) stale.push(previous);
  if (stale.length) {
    const { error: rmError } = await db.storage.from('songs').remove(stale);
    if (rmError) console.error('remove old songs', rmError);
  }

  revalidatePath(`/admin/orders/${id}`);
  return { ok: true };
}

export async function cancelOrder(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const reason = String(formData.get('reason') ?? '').trim();
  if (!reason) return;
  const db = serviceClient();
  await db
    .from('orders')
    .update({ status: 'cancelled', cancel_reason: reason, updated_at: new Date().toISOString() })
    .eq('id', id);
  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${id}`);
}

export async function reopenOrder(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const db = serviceClient();
  await db.from('orders').update({ status: 'new', cancel_reason: null, updated_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/admin');
  revalidatePath(`/admin/orders/${id}`);
}

export async function blockBuyer(formData: FormData) {
  await guard();
  const phone = String(formData.get('phone') ?? '').trim();
  const ip = String(formData.get('ip') ?? '').trim();
  const reason = String(formData.get('reason') ?? '').trim();
  if (!phone || !reason) return;
  const db = serviceClient();
  const { error } = await db.from('blocks').insert({ phone, ip: ip || 'unknown', reason });
  if (error) console.error('block insert', error);
  revalidatePath('/admin/team');
}

export async function unblockBuyer(formData: FormData) {
  await guard();
  const id = String(formData.get('id'));
  const db = serviceClient();
  await db.from('blocks').delete().eq('id', id);
  revalidatePath('/admin/team');
}

export async function addAdmin(formData: FormData) {
  await guard();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email || password.length < 8) return;
  const db = serviceClient();
  const { data: created, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  let userId = created?.user?.id;
  if (error || !userId) {
    const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
    const found = list?.users?.find((u) => u.email?.toLowerCase() === email);
    userId = found?.id;
  }
  if (!userId) {
    console.error('addAdmin failed', error);
    return;
  }
  await db.from('admins').upsert({ user_id: userId, email }, { onConflict: 'user_id' });
  revalidatePath('/admin/team');
}

export async function removeAdmin(formData: FormData) {
  const me = await getAdminUser();
  if (!me) throw new Error('unauthorized');
  const userId = String(formData.get('user_id'));
  if (userId === me.id) return;
  const db = serviceClient();
  await db.from('admins').delete().eq('user_id', userId);
  revalidatePath('/admin/team');
}

export async function replyTicket(formData: FormData) {
  await guard();
  const ticketId = String(formData.get('ticket_id'));
  const body = String(formData.get('body') ?? '').trim();
  if (!body) return;
  const db = serviceClient();
  const { data: ticket } = await db
    .from('tickets')
    .select('unread_for_buyer, status, access_token')
    .eq('id', ticketId)
    .single();
  await db.from('ticket_messages').insert({ ticket_id: ticketId, author: 'admin', body });
  await db
    .from('tickets')
    .update({
      unread_for_buyer: (ticket?.unread_for_buyer ?? 0) + 1,
      unread_for_admin: 0,
      last_message_at: new Date().toISOString(),
    })
    .eq('id', ticketId);
  revalidatePath('/admin/tickets');
  revalidatePath(`/admin/tickets/${ticketId}`);
  const token = (ticket as { access_token?: string } | null)?.access_token;
  if (token) revalidatePath(`/support/${token}`);
}

export async function setTicketStatus(formData: FormData) {
  await guard();
  const ticketId = String(formData.get('ticket_id'));
  const status = String(formData.get('status'));
  const db = serviceClient();
  await db.from('tickets').update({ status }).eq('id', ticketId);
  revalidatePath('/admin/tickets');
  revalidatePath(`/admin/tickets/${ticketId}`);
}
