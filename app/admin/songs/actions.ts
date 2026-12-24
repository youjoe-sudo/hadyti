'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

const MAX_BYTES = 20 * 1024 * 1024;
const PATH_RE = /^library\/[a-z0-9-]{2,40}\.(mp3|m4a|aac|wav|ogg|oga|webm|opus)$/;

/** The audio is uploaded straight from the browser to storage; this records it. */
export async function registerLibrarySong(input: {
  title: string;
  artist: string;
  sort: number;
  path: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const title = String(input.title ?? '').trim().slice(0, 60);
  const artist = String(input.artist ?? '').trim().slice(0, 60);
  const path = String(input.path ?? '').trim();
  const sort = Number(input.sort);

  if (title.length < 2) return { ok: false, error: 'اكتب اسم الأغنية (حرفين على الأقل).' };
  if (!PATH_RE.test(path)) return { ok: false, error: 'ملف الأغنية مش مظبوط — ارفعه تاني.' };

  const db = serviceClient();
  const fileName = path.split('/')[1];
  const { data: files } = await db.storage.from('songs').list('library', { search: fileName, limit: 10 });
  const found = (files ?? []).find((f) => f.name === fileName);
  if (!found) return { ok: false, error: 'الملف موصلش للتخزين — جرّب تاني.' };
  const size = Number((found.metadata as { size?: number } | null)?.size ?? 0);
  if (size > MAX_BYTES) return { ok: false, error: 'الملف أكبر من ٢٠ ميجا.' };

  const id = fileName.replace(/\.[^.]+$/, '');
  const { data: maxRow } = await db
    .from('songs')
    .select('sort')
    .order('sort', { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextSort = Number((maxRow as { sort?: number } | null)?.sort ?? 0) + 1;

  const { error } = await db.from('songs').insert({
    id,
    title,
    artist,
    audio_path: path,
    active: true,
    sort: Number.isFinite(sort) && sort > 0 ? sort : nextSort,
  });
  if (error) {
    console.error('library insert', error);
    return { ok: false, error: 'الملف اترفع بس ماعرفناش نحفظ الأغنية. جرّب تاني.' };
  }

  revalidatePath('/admin/songs');
  revalidatePath('/order');
  return { ok: true };
}

export async function setLibrarySongAudio(id: string, path: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return { ok: false, error: 'أغنية غير معروفة.' };
  if (!PATH_RE.test(path) || !path.startsWith(`library/${id}.`)) return { ok: false, error: 'ملف غلط.' };

  const db = serviceClient();
  const { data: current } = await db.from('songs').select('audio_path').eq('id', id).maybeSingle();
  const previous = (current as { audio_path?: string | null } | null)?.audio_path ?? null;

  const { error } = await db.from('songs').update({ audio_path: path }).eq('id', id);
  if (error) {
    console.error('library audio save', error);
    return { ok: false, error: 'ماعرفناش نحفظ الملف.' };
  }
  if (previous && previous !== path) {
    const { error: rmError } = await db.storage.from('songs').remove([previous]);
    if (rmError) console.error('remove old library audio', rmError);
  }

  revalidatePath('/admin/songs');
  revalidatePath('/order');
  return { ok: true };
}

export async function updateLibrarySong(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return;

  const title = String(formData.get('title') ?? '').trim().slice(0, 60);
  const artist = String(formData.get('artist') ?? '').trim().slice(0, 60);
  const sortRaw = Number(formData.get('sort') ?? 0);
  const active = String(formData.get('active') ?? '') === 'on';

  const db = serviceClient();
  const patch: Record<string, unknown> = { active, artist };
  if (title.length >= 2) patch.title = title;
  if (Number.isFinite(sortRaw)) patch.sort = sortRaw;

  const { error } = await db.from('songs').update(patch).eq('id', id);
  if (error) console.error('library update', error);

  revalidatePath('/admin/songs');
  revalidatePath('/order');
  redirect('/admin/songs?ok=1');
}

export async function toggleLibrarySong(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return;
  const db = serviceClient();
  const { data } = await db.from('songs').select('active').eq('id', id).maybeSingle();
  const active = Boolean((data as { active?: boolean } | null)?.active);
  await db.from('songs').update({ active: !active }).eq('id', id);
  revalidatePath('/admin/songs');
  revalidatePath('/order');
}

export async function deleteLibrarySong(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return;

  const db = serviceClient();
  const { count } = await db.from('orders').select('id', { count: 'exact', head: true }).eq('song_id', id);
  if ((count ?? 0) > 0) {
    await db.from('songs').update({ active: false }).eq('id', id);
    revalidatePath('/admin/songs');
    revalidatePath('/order');
    return;
  }

  const { data: row } = await db.from('songs').select('audio_path').eq('id', id).maybeSingle();
  const path = (row as { audio_path?: string | null } | null)?.audio_path ?? null;
  await db.from('songs').delete().eq('id', id);
  if (path) {
    const { error } = await db.storage.from('songs').remove([path]);
    if (error) console.error('remove library audio', error);
  }

  revalidatePath('/admin/songs');
  revalidatePath('/order');
}
