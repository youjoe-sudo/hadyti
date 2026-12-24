import crypto from 'crypto';

function secret() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.GIFT_SECRET || 'hadyti-gift-fallback';
}

export function giftCookieName(slug: string) {
  return `hdyti_g_${slug.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 48)}`;
}

export function giftToken(slug: string, password: string) {
  return crypto.createHmac('sha256', secret()).update(`${slug}|${password}`).digest('hex');
}

export function isUnlocked(slug: string, password: string | null | undefined, cookieValue: string | undefined) {
  if (!password) return true;
  if (!cookieValue) return false;
  const expect = giftToken(slug, password);
  if (cookieValue.length !== expect.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(cookieValue), Buffer.from(expect));
  } catch {
    return false;
  }
}

export function passwordMatches(input: string, password: string) {
  const a = crypto.createHash('sha256').update(input.trim().toLowerCase()).digest();
  const b = crypto.createHash('sha256').update(password.trim().toLowerCase()).digest();
  return crypto.timingSafeEqual(a, b);
}
