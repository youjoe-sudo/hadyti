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
