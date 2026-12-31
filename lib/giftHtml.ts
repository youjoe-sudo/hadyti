import { serviceClient } from './supabase';

const BUCKET = 'gift-custom';

/** The hand-written HTML for one gift, if the admin saved one. */
export async function getGiftHtml(orderId: string): Promise<string | null> {
  try {
    const db = serviceClient();
    const { data, error } = await db.storage.from(BUCKET).download(`${orderId}.html`);
    if (error || !data) return null;
    const text = await data.text();
    return text.trim() ? text : null;
  } catch {
    return null;
  }
}

export async function saveGiftHtmlFile(orderId: string, html: string): Promise<{ ok: boolean }> {
  const db = serviceClient();
  try {
    await db.storage.createBucket(BUCKET, { public: false });
  } catch {
    /* bucket already there */
  }
  const body = new Blob([html], { type: 'text/html; charset=utf-8' });
  const { error } = await db.storage.from(BUCKET).upload(`${orderId}.html`, body, {
    contentType: 'text/html; charset=utf-8',
    upsert: true,
  });
  if (error) {
    console.error('save gift html', error);
    return { ok: false };
  }
  return { ok: true };
}
