'use server';
import { randomUUID } from 'crypto';

import { serviceClient } from '@/lib/supabase';
import { cairoWallTimeToUtc } from '@/lib/cairo';
import { isValidEgyptPhone, normalizePhone } from '@/lib/format';
import { packageById } from '@/lib/brand';
import { getSong } from '@/lib/songs';
import { clientIp } from '@/lib/ip';
import { occasionEntry } from '@/lib/occasion';

const MAX_PROOF_BYTES = 8 * 1024 * 1024;

export type SubmitResult = { ok: true; code: string; token: string } | { ok: false; error: string };

function str(v: FormDataEntryValue | null): string {
  return typeof v === 'string' ? v.trim() : '';
}

export async function submitOrder(formData: FormData): Promise<SubmitResult> {
  const recipient = str(formData.get('recipient_name'));
  const buyer = str(formData.get('buyer_name'));
  const phoneRaw = str(formData.get('buyer_phone'));
  const message = str(formData.get('message'));
  const songId = str(formData.get('song_id'));
  const songUploadPath = str(formData.get('song_upload_path'));
  const songUploadTitle = str(formData.get('song_upload_title')).slice(0, 60);
  const packageId = str(formData.get('package_id'));
  const openAtRaw = str(formData.get('open_at'));

  if (recipient.length < 2 || recipient.length > 60) return { ok: false, error: 'اسم اللي هتوصله الهدية مطلوب.' };
  if (buyer.length < 2 || buyer.length > 60) return { ok: false, error: 'اسمك مطلوب.' };
  if (!isValidEgyptPhone(phoneRaw)) return { ok: false, error: 'رقم الموبايل مش صح — اكتبه ١١ رقم.' };
  if (message.length < 3) return { ok: false, error: 'اكتب رسالتك الأول.' };
  if (message.length > 700) return { ok: false, error: 'الرسالة أطول من ٧٠٠ حرف.' };
  const uploading = songUploadPath.length > 0;
  if (uploading) {
    if (!/^drafts\/[0-9a-f]{32}\.(mp3|m4a|aac|wav|ogg|oga|mp4|webm|opus)$/i.test(songUploadPath)) {
      return { ok: false, error: 'ملف الأغنية مش مظبوط — ارفعه تاني.' };
    }
  } else if (!(await getSong(songId))) {
    return { ok: false, error: 'اختار أغنية أو ارفع ملف من موبايلك.' };
  }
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
  const giftPasswordRaw = String(formData.get('gift_password') ?? '').trim();
  if (giftPasswordRaw.length > 0 && giftPasswordRaw.length < 4) {
    return { ok: false, error: 'باسوورد الهدية ٤ حروف على الأقل — أو سيبها فاضية.' };
  }
  if (giftPasswordRaw.length > 30) return { ok: false, error: 'باسوورد الهدية طويل — ٣٠ حرف كفاية.' };
  const occasion = String(formData.get('occasion') ?? '').trim() === 'birthday' ? 'birthday' : 'newyear';
  const giftTheme = String(formData.get('gift_theme') ?? '').trim() || null;
  const giftCover = String(formData.get('gift_cover') ?? '').trim() || null;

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

  if (uploading) {
    const { data: files } = await db.storage.from('songs').list('drafts', { search: songUploadPath.split('/')[1], limit: 5 });
    const found = (files ?? []).find((f) => `drafts/${f.name}` === songUploadPath);
    const size = Number((found?.metadata as { size?: number } | null)?.size ?? 0);
    if (!found) return { ok: false, error: 'ملف الأغنية مش موجود — ارفعه تاني.' };
    if (size > 20 * 1024 * 1024) return { ok: false, error: 'ملف الأغنية أكبر من ٢٠ ميجا.' };
  }

  const photoToken = randomUUID().replace(/-/g, '');
  const { data: order, error } = await db
    .from('orders')
    .insert({
      recipient_name: recipient,
      buyer_name: buyer,
      buyer_phone: normalizePhone(phoneRaw),
      message,
      song_id: uploading ? 'custom' : songId,
      song_audio_path: uploading ? songUploadPath : null,
      song_upload_title: uploading ? songUploadTitle || 'أغنيتك' : null,
      package_id: pkg.id,
      amount: pkg.price,
      open_at: openAt.toISOString(),
      status: 'new',
      buyer_ip: ip,
      photo_token: photoToken,
      gift_font: giftFont,
      gift_theme: giftTheme,
      gift_cover: giftCover,
      gift_password: giftPasswordRaw || null,
      custom_entry: occasionEntry(occasion),
    })
    .select('id, code, photo_token')
    .single();

  if (error || !order) {
    console.error('order insert failed', error);
    return { ok: false, error: 'حصلت مشكلة عند حفظ الطلب. جرّب تاني بعد شوية.' };
  }

  return { ok: true, code: order.code as string, token: photoToken };
}

export async function uploadProof(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const code = str(formData.get('code'));
  const file = formData.get('proof');
  if (!code) return { ok: false, error: 'كود الطلب مش موجود.' };
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'اختار صورة التحويل.' };
  if (!file.type.startsWith('image/')) return { ok: false, error: 'لازم صورة.' };
  if (file.size > MAX_PROOF_BYTES) return { ok: false, error: 'الصورة كبيرة أوي.' };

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

export type MediaItem = { path: string; kind: 'image' | 'video'; caption?: string };

export async function finalizeMedia(token: string, items: MediaItem[]): Promise<{ ok: boolean }> {
  if (!/^[0-9a-f]{32}$/i.test(token)) return { ok: false };
  if (!Array.isArray(items) || items.length > 24) return { ok: false };

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id').eq('photo_token', token).maybeSingle();
  const orderId = (order as { id?: string } | null)?.id;
  if (!orderId) return { ok: false };

  const rows = items
    .filter((it) => typeof it.path === 'string' && it.path.startsWith(`${orderId}/`))
    .map((it, i) => ({
      order_id: orderId,
      storage_path: it.path,
      position: i,
      caption: (it.caption ?? '').trim().slice(0, 60) || null,
      kind: it.kind === 'video' ? 'video' : 'image',
    }));

  await db.from('order_photos').delete().eq('order_id', orderId);
  if (rows.length) {
    const { error } = await db.from('order_photos').insert(rows);
    if (error) {
      console.error('media rows failed', error);
      return { ok: false };
    }
  }
  return { ok: true };
}
