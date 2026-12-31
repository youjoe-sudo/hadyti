'use server';

import { revalidatePath } from 'next/cache';
import JSZip from 'jszip';
import { serviceClient } from '@/lib/supabase';
import { getAdminUser } from '@/lib/admin';

async function guard() {
  const user = await getAdminUser();
  if (!user) throw new Error('unauthorized');
}

function safeName(name: string) {
  return name.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\.\./g, '').replace(/^\/+/, '');
}

export async function uploadCustomGift(formData: FormData) {
  await guard();
  const slug = String(formData.get('slug') ?? '').trim();
  const file = formData.get('bundle');
  if (!slug || !(file instanceof File) || file.size === 0) return;

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, gift_slug').eq('gift_slug', slug).maybeSingle();
  if (!order) return;

  const buf = Buffer.from(await file.arrayBuffer());
  const entries: { path: string; data: Buffer; type: string }[] = [];

  if (file.name.toLowerCase().endsWith('.zip')) {
    const zip = await JSZip.loadAsync(buf);
    for (const [name, entry] of Object.entries(zip.files)) {
      if (entry.dir) continue;
      const clean = safeName(name);
      if (!clean || clean.startsWith('__MACOSX/') || clean.includes('/.')) continue;
      entries.push({ path: clean, data: Buffer.from(await entry.async('uint8array')), type: 'application/octet-stream' });
    }
  } else if (/\.html?$/i.test(file.name)) {
    entries.push({ path: 'index.html', data: buf, type: 'text/html' });
  } else {
    return;
  }

  if (entries.length === 0) return;

  // if every file sits under one shared folder, strip it
  const firstSegments = new Set(entries.map((e) => e.path.split('/')[0]));
  if (entries.length > 1 && firstSegments.size === 1 && entries.every((e) => e.path.includes('/'))) {
    const prefix = [...firstSegments][0] + '/';
    entries.forEach((e) => {
      e.path = e.path.slice(prefix.length);
    });
  }

  // clear previous upload for this slug
  const { data: existing } = await db.storage.from('custom-gifts').list(slug, { limit: 100 });
  if (existing?.length) {
    await db.storage.from('custom-gifts').remove(existing.map((f) => `${slug}/${f.name}`));
  }

  for (const e of entries) {
    const up = await db.storage.from('custom-gifts').upload(`${slug}/${e.path}`, e.data, {
      contentType: e.path.endsWith('.html') ? 'text/html' : 'application/octet-stream',
      upsert: true,
    });
    if (up.error) console.error('custom upload', e.path, up.error);
  }

  const entry =
    entries.find((e) => /^index\.html?$/i.test(e.path))?.path ??
    entries.find((e) => /\.html?$/i.test(e.path))?.path ??
    'index.html';

  await db
    .from('orders')
    .update({ gift_mode: 'custom', custom_entry: entry, updated_at: new Date().toISOString() })
    .eq('id', order.id);

  revalidatePath('/admin/gifts');
}

export async function useGeneratedGift(formData: FormData) {
  await guard();
  const slug = String(formData.get('slug') ?? '');
  const db = serviceClient();
  await db.from('orders').update({ gift_mode: 'generated', updated_at: new Date().toISOString() }).eq('gift_slug', slug);
  revalidatePath('/admin/gifts');
}

export async function toggleDemo(formData: FormData) {
  await guard();
  const slug = String(formData.get('slug') ?? '');
  const next = String(formData.get('demo') ?? '') === '1';
  const db = serviceClient();
  await db.from('orders').update({ gift_demo: next, updated_at: new Date().toISOString() }).eq('gift_slug', slug);
  revalidatePath('/admin/gifts');
}


const EXT_TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
};

/** Unpack a ZIP that was uploaded straight to storage (no server body limit). */
export async function importGiftZip(formData: FormData): Promise<{ ok: boolean; count?: number; entry?: string; error?: string }> {
  await guard();
  const slug = String(formData.get('slug') ?? '').trim();
  const zipPath = String(formData.get('zipPath') ?? '').trim();
  if (!slug || !zipPath.startsWith('zips/')) return { ok: false, error: 'bad input' };

  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id').eq('gift_slug', slug).maybeSingle();
  if (!order) return { ok: false, error: 'no order' };

  const { data: file, error } = await db.storage.from('custom-gifts').download(zipPath);
  if (error || !file) return { ok: false, error: 'zip not found' };

  const zip = await JSZip.loadAsync(Buffer.from(await file.arrayBuffer()));
  const entries: { path: string; data: Buffer }[] = [];
  for (const [name, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    const clean = safeName(name);
    if (!clean || clean.startsWith('__MACOSX/') || clean.split('/').some((seg) => seg.startsWith('.'))) continue;
    entries.push({ path: clean, data: Buffer.from(await entry.async('uint8array')) });
  }
  if (entries.length === 0) return { ok: false, error: 'empty zip' };

  // strip a single wrapping folder, e.g. "my-gift/index.html"
  const firstSegments = new Set(entries.map((e) => e.path.split('/')[0]));
  if (firstSegments.size === 1 && entries.every((e) => e.path.includes('/'))) {
    const prefix = `${[...firstSegments][0]}/`;
    entries.forEach((e) => {
      e.path = e.path.slice(prefix.length);
    });
  }

  const { data: existing } = await db.storage.from('custom-gifts').list(slug, { limit: 500 });
  const oldFiles = (existing ?? []).filter((f) => f.id).map((f) => `${slug}/${f.name}`);
  if (oldFiles.length) await db.storage.from('custom-gifts').remove(oldFiles);

  let uploaded = 0;
  for (const e of entries) {
    const ext = e.path.split('.').pop()?.toLowerCase() ?? '';
    const up = await db.storage.from('custom-gifts').upload(`${slug}/${e.path}`, e.data, {
      contentType: EXT_TYPES[ext] ?? 'application/octet-stream',
      upsert: true,
    });
    if (up.error) console.error('custom upload', e.path, up.error);
    else uploaded += 1;
  }

  const entry =
    entries.find((e) => /^index\.html?$/i.test(e.path))?.path ??
    entries.find((e) => /\.html?$/i.test(e.path))?.path ??
    'index.html';

  await db
    .from('orders')
    .update({ gift_mode: 'custom', custom_entry: entry, updated_at: new Date().toISOString() })
    .eq('id', order.id);

  await db.storage.from('custom-gifts').remove([zipPath]);
  revalidatePath('/admin/gifts');
  revalidatePath(`/g/${slug}`);
  return { ok: true, count: uploaded, entry };
}
