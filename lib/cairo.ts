const TZ = 'Africa/Cairo';

/** Offset (minutes) of Africa/Cairo at a given UTC instant. */
function cairoOffsetMinutes(utcMs: number): number {
  const d = new Date(utcMs);
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/** Convert a Cairo wall-clock string "YYYY-MM-DDTHH:mm" to a UTC Date. */
export function cairoWallTimeToUtc(value: string): Date {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return new Date(NaN);
  const [, y, mo, d, h, mi] = m.map(Number) as unknown as number[];
  const naive = Date.UTC(y, mo - 1, d, h, mi, 0);
  let offset = cairoOffsetMinutes(naive);
  let utc = naive - offset * 60000;
  offset = cairoOffsetMinutes(utc);
  utc = naive - offset * 60000;
  return new Date(utc);
}

/** Format an instant as Cairo wall clock "YYYY-MM-DDTHH:mm" for datetime-local inputs. */
export function utcToCairoInput(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour') === '24' ? '00' : get('hour')}:${get('minute')}`;
}

const AR_DATE = new Intl.DateTimeFormat('ar-EG', {
  timeZone: TZ,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const AR_TIME = new Intl.DateTimeFormat('ar-EG', {
  timeZone: TZ,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export function formatCairoDate(iso: string | Date): string {
  return AR_DATE.format(typeof iso === 'string' ? new Date(iso) : iso);
}

export function formatCairoTime(iso: string | Date): string {
  return AR_TIME.format(typeof iso === 'string' ? new Date(iso) : iso);
}

export function formatCairoDateTime(iso: string | Date): string {
  return `${formatCairoDate(iso)} — ${formatCairoTime(iso)}`;
}

export function formatShortDateTime(iso: string | Date): string {
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(typeof iso === 'string' ? new Date(iso) : iso);
}
