import Link from 'next/link';
import AdminSubmit from '@/components/AdminSubmit';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { STATUS_FLOW, STATUS_META, packageById, type OrderStatus } from '@/lib/brand';
import { egp } from '@/lib/format';
import { formatShortDateTime } from '@/lib/cairo';
import { signOut } from './actions';
import AdminNav from '@/components/AdminNav';
import { ORDER_COLS, type Order } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'الطلبات', robots: { index: false, follow: false } };

const PAID_STATUSES = ['paid', 'building', 'ready', 'delivered'];

export default async function AdminHome({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const q = (searchParams.q ?? '').trim();
  const status = searchParams.status ?? 'all';

  let query = db.from('orders').select(ORDER_COLS).order('created_at', { ascending: false }).limit(200);
  if (status !== 'all') query = query.eq('status', status);
  if (q) query = query.or(`code.ilike.%${q}%,recipient_name.ilike.%${q}%,buyer_name.ilike.%${q}%,buyer_phone.ilike.%${q}%`);

  const { data } = await query;
  const orders = (data ?? []) as Order[];

  const { data: all } = await db.from('orders').select('amount, status');
  const rows = (all ?? []) as { amount: number; status: string }[];
  const revenue = rows.filter((r) => PAID_STATUSES.includes(r.status)).reduce((s, r) => s + r.amount, 0);
  const counts = STATUS_FLOW.map((s) => ({ ...s, count: rows.filter((r) => r.status === s.id).length }));

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-xl border border-gold/35 bg-gold/10 text-[13px] font-bold text-gold">ه</span>
            <span className="text-[14px] font-semibold text-cream">لوحة هديتي</span>
          </div>
          <div className="flex items-center gap-3">
            <AdminNav active="orders" />
            <Link href="/" className="text-[12.5px] text-cream/40 hover:text-cream">الموقع</Link>
            <form action={signOut}>
              <AdminSubmit className="text-[12.5px] text-cream/40 hover:text-cream">خروج</AdminSubmit>
            </form>
          </div>
        </div>
      </div>

      <div className="container-x pt-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-gold/25 bg-gold/[0.06] p-5">
            <p className="text-[11.5px] text-cream/45">إجمالي الإيراد</p>
            <p className="num mt-1.5 font-display text-[26px] font-semibold text-gold-light">{egp(revenue)}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="text-[11.5px] text-cream/45">كل الطلبات</p>
            <p className="num mt-1.5 font-display text-[26px] font-semibold text-cream">{rows.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
            <p className="text-[11.5px] text-cream/45">مستنية دفع</p>
            <p className="num mt-1.5 font-display text-[26px] font-semibold text-cream">{counts.find((c) => c.id === 'new')?.count ?? 0}</p>
          </div>
        </div>

        <form className="mt-6 flex flex-wrap gap-2" action="/admin">
          <input
            name="q"
            defaultValue={q}
            placeholder="ابحث بالكود، الاسم، أو الرقم"
            className="field flex-1 !py-2.5 text-[13px]"
          />
          <select name="status" defaultValue={status} className="field !w-auto !py-2.5 text-[13px]">
            <option value="all">كل الحالات</option>
            {STATUS_FLOW.map((s) => (
              <option key={s.id} value={s.id}>{s.short}</option>
            ))}
            <option value="cancelled">ملغي</option>
          </select>
          <AdminSubmit className="btn-ghost !px-5 !py-2.5 !text-[13px]">ابحث</AdminSubmit>
        </form>

        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
          <div className="hidden grid-cols-[100px_1fr_1fr_110px_120px_100px] gap-3 bg-white/[0.04] px-4 py-3 text-[11.5px] text-cream/40 lg:grid">
            <span>الكود</span>
            <span>الهدية لـ</span>
            <span>من</span>
            <span>المبلغ</span>
            <span>بتفتح</span>
            <span>الحالة</span>
          </div>

          {orders.length === 0 && (
            <p className="px-4 py-10 text-center text-[13px] text-cream/35">مفيش طلبات بالفلتر ده.</p>
          )}

          {orders.map((o) => {
            const meta = STATUS_META[o.status];
            return (
              <Link
                key={o.id}
                href={`/admin/orders/${o.id}`}
                className="grid gap-2 border-t border-white/[0.06] px-4 py-3.5 text-[13px] transition-colors hover:bg-white/[0.03] lg:grid-cols-[100px_1fr_1fr_110px_120px_100px] lg:items-center lg:gap-3"
              >
                <span className="num text-[12.5px] text-gold-light">{o.code}</span>
                <span className="text-cream">{o.recipient_name}</span>
                <span className="text-cream/50">{o.buyer_name} · <span dir="ltr">{o.buyer_phone}</span></span>
                <span className="num text-cream/70">{egp(o.amount)}</span>
                <span className="text-[12px] text-cream/40">{formatShortDateTime(o.open_at)}</span>
                <span className={`chip w-fit ${meta.className}`}>{meta.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
