import Link from 'next/link';
import AdminSubmit from '@/components/AdminSubmit';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import AdminNav from '@/components/AdminNav';
import { addAdmin, blockBuyer, changeAdminPassword, removeAdmin, unblockBuyer } from '../actions';
import { formatShortDateTime } from '@/lib/cairo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الإعدادات', robots: { index: false, follow: false } };

export default async function TeamPage({ searchParams }: { searchParams?: { pw?: string } }) {
  const me = await requireAdmin();
  const db = serviceClient();
  const [{ data: admins }, { data: blocks }] = await Promise.all([
    db.from('admins').select('*').order('created_at', { ascending: true }),
    db.from('blocks').select('*').order('created_at', { ascending: false }).limit(100),
  ]);

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-[13px] text-cream/50 hover:text-cream">← الطلبات</Link>
            <AdminNav active="settings" />
          </div>
        </div>
      </div>

      <div className="container-x pt-8">
        {searchParams?.pw && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-[12.5px] ${
              searchParams.pw === 'ok'
                ? 'border-[#2E7D5B]/50 bg-[#2E7D5B]/10 text-[#9BE0BE]'
                : 'border-[#8C2F39]/50 bg-[#8C2F39]/10 text-[#E6A3A9]'
            }`}
          >
            {searchParams.pw === 'ok'
              ? 'اتغيّر الباسورد. استخدم الباسورد الجديد من المرة الجاية.'
              : searchParams.pw === 'short'
              ? 'الباسورد الجديد لازم ٨ حروف على الأقل.'
              : searchParams.pw === 'wrong'
              ? 'الباسورد الحالي غلط.'
              : 'مش قادرين نغيّر الباسورد دلوقتي. جرّب تاني.'}
          </div>
        )}
      </div>

      <div className="container-x grid gap-6 pt-2 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
          <h2 className="text-[15px] font-semibold text-cream">باسورد حسابك</h2>
          <p className="mt-1 text-[12px] text-cream/40">غيّر باسورد الدخول بتاعك انت.</p>
          <form action={changeAdminPassword} className="mt-4 space-y-2.5">
            <input name="current_password" type="password" dir="ltr" placeholder="الباسورد الحالي" className="field !py-2.5 text-[13px]" required autoComplete="current-password" />
            <input name="new_password" type="password" dir="ltr" placeholder="الباسورد الجديد — ٨ حروف على الأقل" className="field !py-2.5 text-[13px]" minLength={8} required autoComplete="new-password" />
            <AdminSubmit className="btn-gold w-full !py-2.5 !text-[13px]">غيّر الباسورد</AdminSubmit>
          </form>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
          <h2 className="text-[15px] font-semibold text-cream">الإداريين</h2>
          <p className="mt-1 text-[12px] text-cream/40">أي إيميل هنا يقدر يدخل من /admin/login بالباسورد بتاعه.</p>

          <div className="mt-4 space-y-2">
            {(admins ?? []).length === 0 && <p className="text-[12.5px] text-cream/30">مفيش إداريين مضافين — الإيميل الأساسي شغال.</p>}
            {(admins ?? []).map((a) => (
              <div key={a.user_id} className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2.5">
                <span dir="ltr" className="text-[12.5px] text-cream/80">{a.email}</span>
                <form action={removeAdmin}>
                  <input type="hidden" name="user_id" value={a.user_id} />
                  <AdminSubmit
                    disabled={a.user_id === me.id}
                    className="text-[11.5px] text-cream/40 hover:text-[#E6A3A9] disabled:opacity-30"
                  >
                    {a.user_id === me.id ? 'انت' : 'شيل'}
                  </AdminSubmit>
                </form>
              </div>
            ))}
          </div>

          <form action={addAdmin} className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-[12px] text-cream/45">ضيف إداري جديد</p>
            <input name="email" type="email" dir="ltr" placeholder="email@example.com" className="field !py-2.5 text-[13px]" required />
            <input name="password" type="password" dir="ltr" placeholder="باسورد ٨ حروف على الأقل" className="field !py-2.5 text-[13px]" minLength={8} required />
            <AdminSubmit className="btn-gold w-full !py-2.5 !text-[13px]">ضيف</AdminSubmit>
          </form>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
          <h2 className="text-[15px] font-semibold text-cream">الحجب</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-cream/40">
            الحجب بيتطبق على الرقم + الـ IP مع بعض. الرقم لوحده مش كفاية.
          </p>

          <div className="mt-4 space-y-2">
            {(blocks ?? []).length === 0 && <p className="text-[12.5px] text-cream/30">مفيش حجب.</p>}
            {(blocks ?? []).map((b) => (
              <div key={b.id} className="rounded-xl border border-[#8C2F39]/30 bg-[#8C2F39]/[0.06] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="text-[12px] text-cream/80">{b.phone}</span>
                  <form action={unblockBuyer}>
                    <input type="hidden" name="id" value={b.id} />
                    <AdminSubmit className="text-[11.5px] text-cream/40 hover:text-cream">شيل الحجب</AdminSubmit>
                  </form>
                </div>
                <p dir="ltr" className="mt-1 text-[10.5px] text-cream/30">{b.ip} · {formatShortDateTime(b.created_at)}</p>
                <p className="mt-1 text-[11.5px] text-cream/50">{b.reason}</p>
              </div>
            ))}
          </div>

          <form action={blockBuyer} className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
            <p className="text-[12px] text-cream/45">احجب مشتري</p>
            <input name="phone" dir="ltr" placeholder="+201xxxxxxxxx" className="field !py-2.5 text-[13px]" required />
            <input name="ip" dir="ltr" placeholder="IP (من صفحة الطلب)" className="field !py-2.5 text-[13px]" />
            <input name="reason" placeholder="سبب الحجب" className="field !py-2.5 text-[13px]" required />
            <AdminSubmit className="btn-ghost w-full !py-2.5 !text-[13px]">احجب</AdminSubmit>
          </form>
        </div>
      </div>
    </div>
  );
}
