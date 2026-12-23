'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { randomUUID } from 'crypto';
import { authClient, serviceClient } from '@/lib/supabase';
import { cairoWallTimeToUtc } from '@/lib/cairo';
import { packageById, songById, type OrderStatus } from '@/lib/brand';
import { getAdminUser } from '@/lib/admin';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? '';

export async function requestCode(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (email !== ADMIN_EMAIL.toLowerCase()) return { error: 'الإيميل ده مش إيميل الإدارة.' };
  const supabase = authClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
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
  revalidatePath(`/admin/orders/${id}`);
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
  const message = String(formData.get('message') ?? '').trim();
  const songId = String(formData.get('song_id') ?? '').trim();
  const packageId = String(formData.get('package_id') ?? '').trim();
  const openAtRaw = String(formData.get('open_at') ?? '').trim();
  const notes = String(formData.get('admin_notes') ?? '').trim();

  const pkg = packageById(packageId);
  const openAt = cairoWallTimeToUtc(openAtRaw);

  if (!recipient || !message || !songById(songId) || Number.isNaN(openAt.getTime())) return;

  await db
    .from('orders')
    .update({
      recipient_name: recipient,
      buyer_name: buyer,
      buyer_phone: phone,
      message,
      song_id: songId,
      package_id: pkg.id,
      amount: pkg.price,
      open_at: openAt.toISOString(),
      admin_notes: notes || null,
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
