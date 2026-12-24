'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

const MAX_BYTES = 20 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
  'audio/opus': 'opus',
};

function asFile(v: FormDataEntryValue | null): File | null {
  if (!v || typeof v === 'string') return null;
  const f = v as File;
  if (typeof f.size !== 'number' || f.size <= 0) return null;
  if (typeof (f as unknown as Blob).arrayBuffer !== 'function') return null;
  return f;
}

function extOf(file: File) {
  const byType = EXT_BY_TYPE[file.type];
  if (byType) return byType;
  const fromName = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'webm', 'opus'].includes(fromName) ? fromName : 'mp3';
}

async function uploadAudio(file: File, slug: string): Promise<{ path: string | null; error?: string }> {
  const db = serviceClient();
  const path = `library/${slug}.${extOf(file)}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const up = await db.storage.from('songs').upload(path, bytes, {
    contentType: file.type || 'audio/mpeg',
    upsert: true,
  });
  if (up.error) {
    console.error('library audio upload', up.error);
    return { path: null, error: up.error.message };
  }
  return { path };
}

function slugFor(title: string) {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  const tail = randomUUID().replace(/-/g, '').slice(0, 6);
  return `${base || 'song'}-${tail}`;
}

export async function addLibrarySong(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get('title') ?? '').trim().slice(0, 60);
  const artist = String(formData.get('artist') ?? '').trim().slice(0, 60);
  const sortRaw = Number(formData.get('sort') ?? 0);
  const file = asFile(formData.get('audio'));

  if (title.length < 2) redirect('/admin/songs?err=title');
  if (!file) redirect('/admin/songs?err=nofile');
  if (file.size > MAX_BYTES) redirect('/admin/songs?err=size');

  const db = serviceClient();
  const id = slugFor(title);
  const up = await uploadAudio(file, id);
  if (!up.path) redirect(`/admin/songs?err=upload&m=${encodeURIComponent((up.error ?? '').slice(0, 90))}`);
  const path = up.path;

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
    artist: artist || '',
    audio_path: path,
    active: true,
    sort: Number.isFinite(sortRaw) && sortRaw > 0 ? sortRaw : nextSort,
  });
  if (error) {
    console.error('library insert', error);
    redirect('/admin/songs?err=db');
  }

  revalidatePath('/admin/songs');
  revalidatePath('/order');
  redirect('/admin/songs?ok=1');
}

export async function updateLibrarySong(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return;

  const title = String(formData.get('title') ?? '').trim().slice(0, 60);
  const artist = String(formData.get('artist') ?? '').trim().slice(0, 60);
  const sortRaw = Number(formData.get('sort') ?? 0);
  const active = String(formData.get('active') ?? '') === 'on';
  const file = asFile(formData.get('audio'));

  const db = serviceClient();
  const patch: Record<string, unknown> = {};
  if (title.length >= 2) patch.title = title;
  patch.artist = artist;
  if (Number.isFinite(sortRaw)) patch.sort = sortRaw;
  patch.active = active;

  if (file && file.size <= MAX_BYTES) {
    const { data: current } = await db.from('songs').select('audio_path').eq('id', id).maybeSingle();
    const previous = (current as { audio_path?: string | null } | null)?.audio_path ?? null;
    const up = await uploadAudio(file, id);
    const path = up.path;
    if (path) {
      patch.audio_path = path;
      if (previous && previous !== path) {
        const { error: rmError } = await db.storage.from('songs').remove([previous]);
        if (rmError) console.error('remove old library audio', rmError);
      }
    }
  }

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
    // never break an order that already picked this song — deactivate instead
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
