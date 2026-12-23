import { headers } from 'next/headers';

/** Best-effort client IP behind Vercel's proxy. */
export function clientIp(): string {
  const h = headers();
  const fwd = h.get('x-forwarded-for') ?? '';
  const first = fwd.split(',')[0]?.trim();
  return first || h.get('x-real-ip') || 'unknown';
}
