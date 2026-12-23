import { serviceClient } from './supabase';

/**
 * Public object URL for a private-by-obscurity path (order UUID folders).
 * We avoid signed URLs here so the gift page never depends on server-side
 * signing; paths are unguessable and gift pages stay private by slug.
 */
export function publicUrl(bucket: string, path: string | null): string | null {
  if (!path) return null;
  const db = serviceClient();
  const { data } = db.storage.from(bucket).getPublicUrl(path);
  return data?.publicUrl ?? null;
}

export const signedUrl = async (bucket: string, path: string | null, _expiresIn = 3600) =>
  publicUrl(bucket, path);
