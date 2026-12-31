import { headers } from 'next/headers';

/**
 * The address this request actually came in on, so a link we show or send
 * always points at the deployment the admin is using.
 */
export function currentSiteUrl(): string {
  try {
    const h = headers();
    const host = h.get('x-forwarded-host') ?? h.get('host');
    const proto = h.get('x-forwarded-proto') ?? 'https';
    if (host) return `${proto}://${host}`;
  } catch {
    // not in a request scope
  }
  return process.env.NEXT_PUBLIC_SITE_URL || 'https://hadyti.vercel.app';
}
