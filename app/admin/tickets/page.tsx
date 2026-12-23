import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import AdminNav from '@/components/AdminNav';
import { formatShortDateTime } from '@/lib/cairo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'التذاكر', robots: { index: false, follow: false } };

export default async function TicketsPage({ searchParams }: { searchParams: { status?: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const status = searchParams.status ?? 'open';

  let q = db.from('tickets').select('*').order('last_message_at', { ascending: false }).limit(100);
  if (status !== 'all') q = q.eq('status', status);
  const { data } = await q;
  const tickets = data ?? [];

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-[13px] text-cream/50 hover:text-cream">← الطلبات</Link>
            <AdminNav active="tickets" />
          </div>
          <div className="flex items-center gap-1.5 text-[12px]">
            {['open', 'closed', 'all'].map((s) => (
              <Link
                key={s}
                href={`/admin/tickets?status=${s}`}
                className={`rounded-lg px-2.5 py-1 ${status === s ? 'bg-white/10 text-cream' : 'text-cream/40 hover:text-cream/70'}`}
              >
                {s === 'open' ? 'مفتوحة' : s === 'closed' ? 'مقفولة' : 'الكل'}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x pt-8">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          {tickets.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-cream/35">مفيش تذاكر.</p>}
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tickets/${t.id}`}
              className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 text-[13px] transition-colors last:border-0 hover:bg-white/[0.03]"
            >
              <div className="flex items-center gap-3">
                {t.unread_for_admin > 0 && <span className="h-2 w-2 rounded-full bg-gold" />}
                <span className="num text-[12.5px] text-gold-light">{t.code}</span>
                <span className="text-cream/50" dir="ltr">{t.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                {t.unread_for_admin > 0 && (
                  <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10.5px] text-gold-light">{t.unread_for_admin} جديد</span>
                )}
                <span className="text-[11.5px] text-cream/35">{formatShortDateTime(t.last_message_at)}</span>
                <span className={`chip ${t.status === 'open' ? 'border-[#2E7D5B]/50 bg-[#2E7D5B]/15 text-[#9BE0BE]' : 'border-cream/20 bg-cream/10 text-cream-dim'}`}>
                  {t.status === 'open' ? 'مفتوحة' : 'مقفولة'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
