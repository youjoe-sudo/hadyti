'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { randomBytes } from 'crypto';
import { serviceClient } from '@/lib/supabase';
import { isValidEgyptPhone, normalizePhone } from '@/lib/format';
import { clientIp } from '@/lib/ip';

async function isBlocked(phone: string, ip: string) {
  const db = serviceClient();
  const { data } = await db.from('blocks').select('id').eq('phone', phone).eq('ip', ip).limit(1);
  return Boolean(data && data.length);
}

export async function openTicket(formData: FormData): Promise<{ error: string } | undefined> {
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const phoneRaw = String(formData.get('phone') ?? '').trim();

  if (!code) return { error: 'اكتب كود الطلب.' };
  if (!isValidEgyptPhone(phoneRaw)) return { error: 'رقم الموبايل مش صح — اكتبه ١١ رقم.' };

  const phone = normalizePhone(phoneRaw);
  const ip = clientIp();
  if (await isBlocked(phone, ip)) {
    return { error: 'مش قادرين نستقبل طلبات من الرقم ده. كلمنا على واتساب.' };
  }

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, code, buyer_phone').eq('code', code).maybeSingle();
  if (!order || order.buyer_phone !== phone) {
    return { error: 'الكود والرقم مش متطابقين. راجع بيانات الطلب.' };
  }

  const { data: existing } = await db
    .from('tickets')
    .select('access_token')
    .eq('code', code)
    .eq('phone', phone)
    .eq('status', 'open')
    .maybeSingle();

  if (existing?.access_token) redirect(`/support/${existing.access_token}`);

  const token = randomBytes(16).toString('hex');
  const { error } = await db.from('tickets').insert({
    order_id: order.id,
    code,
    phone,
    access_token: token,
    status: 'open',
  });
  if (error) {
    console.error('ticket insert', error);
    return { error: 'حصلت مشكلة. جرّب تاني.' };
  }
  redirect(`/support/${token}`);
}

export async function postBuyerMessage(formData: FormData): Promise<{ error: string } | undefined> {
  const token = String(formData.get('token') ?? '');
  const body = String(formData.get('body') ?? '').trim();
  if (!token || !body) return { error: 'اكتب رسالتك.' };
  if (body.length > 1500) return { error: 'الرسالة طويلة أوي.' };

  const db = serviceClient();
  const { data: ticket } = await db.from('tickets').select('id, status, unread_for_admin').eq('access_token', token).maybeSingle();
  if (!ticket) return { error: 'مفيش تذكرة باللينك ده.' };
  if (ticket.status !== 'open') return { error: 'التذكرة مقفولة — مش هينفع ترد.' };

  await db.from('ticket_messages').insert({ ticket_id: ticket.id, author: 'buyer', body });
  revalidatePath(`/support/${token}`);
  revalidatePath(`/admin/tickets/${ticket.id}`);
  await db
    .from('tickets')
    .update({ unread_for_admin: (ticket.unread_for_admin ?? 0) + 1, last_message_at: new Date().toISOString() })
    .eq('id', ticket.id);

  redirect(`/support/${token}`);
}
