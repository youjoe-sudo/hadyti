import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import PhotoManager from '@/components/PhotoManager';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = { title: 'صور هديتك', robots: { index: false, follow: false } };

const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ewlrxgvkmjcvqmjmhwsh.supabase.co';

export default async function PrivatePhotosPage({ params }: { params: { token: string } }) {
  const db = serviceClient();
  const { data: order } = await db
    .from('orders')
    .select('id, code, recipient_name, status')
    .eq('photo_token', params.token)
    .maybeSingle();
  if (!order) notFound();

  const { data: rows } = await db
    .from('order_photos')
    .select('id, storage_path, position')
    .eq('order_id', order.id)
    .order('position', { ascending: true });

  const photos = (rows ?? []).map((p: { id: string; storage_path: string; position: number }) => ({
    id: p.id,
    url: `${BASE}/storage/v1/object/public/gift-photos/${p.storage_path}`,
    position: p.position,
  }));

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/" className="text-[13px] text-cream/50 hover:text-cream">← الرئيسية</Link>
        <span className="num text-[12.5px] text-cream/40">{order.code}</span>
      </div>

      <div className="container-x max-w-xl pt-10">
        <h1 className="font-display text-[24px] font-semibold text-cream">صور هدية {order.recipient_name}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-cream/45">
          اللينك ده خاص بيك انت بس. الصور اللي هترفعها هنا بتوصل للهدية على طول، ومش بتظهر لفريقنا في لوحة الطلبات.
        </p>

        <div className="mt-7 rounded-2xl border border-white/10 bg-navy-soft/40 p-5">
          <PhotoManager token={params.token} initial={photos} />
        </div>

        <p className="mt-6 text-[12px] leading-relaxed text-cream/30">
          احتفظ باللينك ده — تقدر ترجع تاني في أي وقت تغيّر الصور قبل ما الهدية تفتح.
        </p>
      </div>
    </div>
  );
}
