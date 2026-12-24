'use server';
import { randomUUID } from 'crypto';

import { serviceClient } from '@/lib/supabase';
import { cairoWallTimeToUtc } from '@/lib/cairo';
import { isValidEgyptPhone, normalizePhone } from '@/lib/format';
import { packageById, songById } from '@/lib/brand';
import { clientIp } from '@/lib/ip';

const MAX_PHOTOS = 6;
const MAX_PHOTO_BYTES = 6 * 1024 * 1024;

export type SubmitResult = { ok: true; code: string } | { ok: false; error: string };

function str(v: FormDataEntryValue | null): string {
  return typeof v === 'string' ? v.trim() : '';
}

export async function submitOrder(formData: FormData): Promise<SubmitResult> {
  const recipient = str(formData.get('recipient_name'));
  const buyer = str(formData.get('buyer_name'));
  const phoneRaw = str(formData.get('buyer_phone'));
  const message = str(formData.get('message'));
  const songId = str(formData.get('song_id'));
  const packageId = str(formData.get('package_id'));
  const openAtRaw = str(formData.get('open_at'));

  if (recipient.length < 2 || recipient.length > 60) return { ok: false, error: 'اسم اللي هتوصله الهدية مطلوب.' };
  if (buyer.length < 2 || buyer.length > 60) return { ok: false, error: 'اسمك مطلوب.' };
  if (!isValidEgyptPhone(phoneRaw)) return { ok: false, error: 'رقم الموبايل مش صح — اكتبه ١١ رقم.' };
  if (message.length < 3) return { ok: false, error: 'اكتب رسالتك الأول.' };
  if (message.length > 700) return { ok: false, error: 'الرسالة أطول من ٧٠٠ حرف.' };
  if (!songById(songId)) return { ok: false, error: 'اختار أغنية من القايمة.' };
  const pkg = packageById(packageId);
  if (!pkg) return { ok: false, error: 'اختار باقة.' };

  const openAt = cairoWallTimeToUtc(openAtRaw);
  if (Number.isNaN(openAt.getTime())) return { ok: false, error: 'اختار يوم وساعة فتح الهدية.' };
  if (openAt.getTime() < Date.now() + 10 * 60 * 1000) {
    return { ok: false, error: 'وقت الفتح لازم يكون بعد ١٠ دقايق على الأقل من دلوقتي.' };
  }
  if (openAt.getTime() > Date.now() + 1000 * 60 * 60 * 24 * 400) {
    return { ok: false, error: 'وقت الفتح بعيد جدًا — أقصى حاجة سنة.' };
  }

  const giftFont = String(formData.get('gift_font') ?? '').trim() || null;
  const giftTheme = String(formData.get('gift_theme') ?? '').trim() || null;
  let captions: string[] = [];
  try {
    const raw = JSON.parse(String(formData.get('captions') ?? '[]'));
    if (Array.isArray(raw)) captions = raw.map((c) => String(c ?? '').slice(0, 60));
  } catch {
    captions = [];
  }

  const photos = formData.getAll('photos').filter((p): p is File => p instanceof File && p.size > 0);
  if (photos.length > MAX_PHOTOS) return { ok: false, error: 'أقصى عدد صور ٦.' };
  for (const p of photos) {
    if (!p.type.startsWith('image/')) return { ok: false, error: 'الملفات لازم تكون صور.' };
    if (p.size > MAX_PHOTO_BYTES) return { ok: false, error: 'صورة كبيرة أوي — جرّب صورة تانية.' };
  }

  const db = serviceClient();
  const ip = clientIp();

  const { data: blocked } = await db
    .from('blocks')
    .select('id')
    .eq('phone', normalizePhone(phoneRaw))
    .eq('ip', ip)
    .limit(1);
  if (blocked && blocked.length) {
    return { ok: false, error: 'مش قادرين نستقبل طلب جديد من الرقم ده. كلمنا على واتساب.' };
  }

  const { data: order, error } = await db
    .from('orders')
    .insert({
      recipient_name: recipient,
      buyer_name: buyer,
      buyer_phone: normalizePhone(phoneRaw),
      message,
      song_id: songId,
      package_id: pkg.id,
      amount: pkg.price,
      open_at: openAt.toISOString(),
      status: 'new',
      buyer_ip: ip,
      photo_token: randomUUID().replace(/-/g, ''),
      gift_font: giftFont,
      gift_theme: giftTheme,
    })
    .select('id, code')
    .single();

  if (error || !order) {
    console.error('order insert failed', error);
    return { ok: false, error: 'حصلت مشكلة عند حفظ الطلب. جرّب تاني بعد شوية.' };
  }

  for (let i = 0; i < photos.length; i++) {
    const file = photos[i];
    const ext = file.type === 'image/png' ? 'png' : 'jpg';
    const path = `${order.id}/${i + 1}.${ext}`;
    const up = await db.storage.from('gift-photos').upload(path, file, { contentType: file.type, upsert: true });
    if (up.error) {
      console.error('photo upload failed', up.error);
      continue;
    }
    await db.from('order_photos').insert({
      order_id: order.id,
      storage_path: path,
      position: i,
      caption: captions[i]?.trim() || null,
    });
  }

  return { ok: true, code: order.code as string };
}

export async function uploadProof(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const code = str(formData.get('code'));
  const file = formData.get('proof');
  if (!code) return { ok: false, error: 'كود الطلب مش موجود.' };
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'اختار صورة التحويل.' };
  if (!file.type.startsWith('image/')) return { ok: false, error: 'لازم صورة.' };
  if (file.size > MAX_PHOTO_BYTES) return { ok: false, error: 'الصورة كبيرة أوي.' };

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, status').eq('code', code).maybeSingle();
  if (!order) return { ok: false, error: 'مفيش طلب بالكود ده.' };

  const ext = file.type === 'image/png' ? 'png' : 'jpg';
  const path = `${order.id}/proof-${Date.now()}.${ext}`;
  const up = await db.storage.from('payment-proofs').upload(path, file, { contentType: file.type, upsert: true });
  if (up.error) {
    console.error('proof upload failed', up.error);
    return { ok: false, error: 'مش عارفين نرفع الصورة دلوقتي. جرّب تاني.' };
  }
  await db.from('orders').update({ proof_path: path, updated_at: new Date().toISOString() }).eq('id', order.id);
  return { ok: true };
}
