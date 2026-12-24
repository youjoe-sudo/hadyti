import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// The project URL is public; fall back to it so a missing build-time env
// can never leave the server without a client.
const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

// Every read must hit the database, never Next's fetch cache: order status,
// names and settings change in the admin and the customer page has to show it
// on the next request.
const liveFetch = ((input: unknown, init?: unknown) =>
  fetch(input as RequestInfo, { ...(init as RequestInit), cache: 'no-store' })) as typeof fetch;

/** Service-role client: server only. Never import from a client component. */
export function serviceClient(): SupabaseClient {
  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: liveFetch },
  });
}

/** Anon client for browser uploads (signed URLs). */
export function browserClient(): SupabaseClient {
  return createClient(url, anon, { auth: { persistSession: false } });
}

/** Cookie-bound client for admin auth (server components + actions). */
export function authClient() {
  const cookieStore = cookies();
  return createServerClient(url, anon, {
    auth: { flowType: 'implicit' },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          /* called from a server component — middleware refreshes the session */
        }
      },
    },
  });
}
