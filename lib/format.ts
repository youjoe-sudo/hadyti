export function egp(amount: number): string {
  return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(amount) + ' ج.م';
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('00')) return '+' + digits.slice(2);
  if (digits.startsWith('0')) return '+20' + digits.slice(1);
  return digits;
}

export function isValidEgyptPhone(raw: string): boolean {
  const d = raw.replace(/\D/g, '');
  const local = d.startsWith('20') ? d.slice(2) : d.startsWith('0') ? d.slice(1) : d;
  return /^1[0125]\d{8}$/.test(local);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 40);
}
