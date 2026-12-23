import { serviceClient } from './supabase';

export async function signedUrl(bucket: string, path: string | null, expiresIn = 3600): Promise<string | null> {
  if (!path) return null;
  const db = serviceClient();
  const { data, error } = await db.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) {
    console.error('signedUrl failed', bucket, path, error.message);
    return null;
  }
  return data?.signedUrl ?? null;
}
