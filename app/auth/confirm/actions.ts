'use server';

import { authClient } from '@/lib/supabase';

export async function setSessionFromTokens(access: string, refresh: string) {
  const supabase = authClient();
  const { error } = await supabase.auth.setSession({ access_token: access, refresh_token: refresh });
  if (error) return { ok: false };
  return { ok: true };
}
