import Link from 'next/link';
import AdminSubmit from '@/components/AdminSubmit';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import AdminNav from '@/components/AdminNav';
import { formatShortDateTime } from '@/lib/cairo';
import { toggleDemo, uploadCustomGift, useGeneratedGift } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الهدايا', robots: { index: false, follow: false } };

export default async function GiftsPage() {
  await requireAdmin();
  const db = serviceClient();
  const { data } = await db
    .from('orders')
    .select('id, code, gift_slug, recipient_name, gift_mode, custom_entry, open_at, status, gift_demo')
    .not('gift_slug', 'is', null)
    .order('created_at', { ascending: false })
    .limit(100);
  const rows = data ?? [];

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-[13px] text-cream/50 hover:text-cream">← الطلبات</Link>
            <AdminNav active="gifts" />
          </div>
        </div>
      </div>

      <div className="container-x pt-8">
        <div className="rounded-2xl border border-gold/25 bg-gold/[0.05] p-5">
          <h2 className="text-[15px] font-semibold text-cream">ارفع هدية جاهزة</h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/45">
            ارفع ملف ZIP فيه صفحة الهدية كاملة (index.html + الصور والأغنية والـ CSS والـ JS). الملفات بتتقدم على /g/&lt;slug&gt;
            جوه إطار معزول، فمش بتقدر توصل لبيانات اللوحة.
          </p>
          <form action={uploadCustomGift} className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label className="field-label">الهدية (slug)</label>
              <select name="slug" className="field !py-2.5 text-[13px]" required>
                <option value="">اختار هدية</option>
                {rows.map((r) => (
                  <option key={r.id} value={r.gift_slug}>
                    {r.recipient_name} — <span dir="ltr" className="ltrnum num">{r.code}</span>
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">ملف ZIP أو HTML</label>
              <input
                type="file"
                name="bundle"
                accept=".zip,.html,.htm"
                required
                className="field !py-2 text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-gold/20 file:px-2 file:py-1 file:text-gold-light"
              />
            </div>
            <AdminSubmit className="btn-gold !py-2.5 !text-[13px]">ارفع</AdminSubmit>
          </form>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
          <div className="hidden grid-cols-[110px_1fr_120px_130px_120px] gap-3 bg-white/[0.04] px-4 py-3 text-[11.5px] text-cream/40 lg:grid">
            <span>الكود</span>
            <span>الهدية لـ</span>
            <span>النوع</span>
            <span>بتفتح</span>
            <span>روابط</span>
          </div>
          {rows.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-cream/35">مفيش هدايا بِلينك لحد الآن.</p>}
          {rows.map((r) => (
            <div key={r.id} className="grid gap-2 border-t border-white/[0.06] px-4 py-3.5 text-[13px] lg:grid-cols-[110px_1fr_120px_130px_120px] lg:items-center lg:gap-3">
              <span className="num text-[12.5px] text-gold-light">{r.code}</span>
              <span className="text-cream">{r.recipient_name}</span>
              <span className={`chip w-fit ${r.gift_mode === 'custom' ? 'border-gold/40 bg-gold/10 text-gold-light' : 'border-white/15 text-cream/50'}`}>
                {r.gift_mode === 'custom' ? 'مرفوعة' : 'مولّدة'}
              </span>
              <span className="text-[11.5px] text-cream/40">{formatShortDateTime(r.open_at)}</span>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/gifts/preview/${r.gift_slug}`} className="text-[11.5px] text-cream/60 hover:text-gold-light">معاينة</Link>
                <Link href={`/g/${r.gift_slug}`} className="text-[11.5px] text-cream/60 hover:text-gold-light">اللينك</Link>
                <form action={toggleDemo}>
                  <input type="hidden" name="slug" value={r.gift_slug} />
                  <input type="hidden" name="demo" value={r.gift_demo ? '0' : '1'} />
                  <AdminSubmit className={`text-[11.5px] ${r.gift_demo ? 'text-gold-light' : 'text-cream/35'} hover:text-gold-light`}>
                    {r.gift_demo ? 'وضع العرض ✓' : 'وضع العرض'}
                  </AdminSubmit>
                </form>
                {r.gift_mode === 'custom' && (
                  <form action={useGeneratedGift}>
                    <input type="hidden" name="slug" value={r.gift_slug} />
                    <AdminSubmit className="text-[11.5px] text-cream/35 hover:text-cream/70">رجّع للمولّدة</AdminSubmit>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
