import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'معاينة', robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: { slug: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const { data: order } = await db.from('orders').select('id, gift_mode, custom_entry, gift_slug').eq('gift_slug', params.slug).maybeSingle();
  if (!order) notFound();

  return (
    <div className="min-h-screen bg-navy">
      <div className="flex h-[52px] items-center justify-between border-b border-white/[0.06] px-4">
        <Link href="/admin/gifts" className="text-[12.5px] text-cream/50 hover:text-cream">← الهدايا</Link>
        <span className="text-[12px] text-cream/40">معاينة (مش اللينك العام)</span>
      </div>
      {order.gift_mode === 'custom' ? (
        <iframe
          src={`/api/custom/${order.gift_slug}/${order.custom_entry ?? 'index.html'}`}
          sandbox="allow-scripts allow-popups allow-forms allow-modals"
          className="h-[calc(100vh-52px)] w-full border-0"
          title="معاينة الهدية"
        />
      ) : (
        <div className="grid h-[calc(100vh-52px)] place-items-center px-6 text-center">
          <div>
            <p className="text-[13.5px] text-cream/60">الهدية دي مولّدة من الموقع، مش مرفوعة.</p>
            <Link href={`/g/${order.gift_slug}`} className="btn-ghost mt-4">افتح صفحة الهدية</Link>
          </div>
        </div>
      )}
    </div>
  );
}
