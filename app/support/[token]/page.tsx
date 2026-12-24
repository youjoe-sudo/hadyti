import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import { postBuyerMessage } from '../actions';
import { formatShortDateTime } from '@/lib/cairo';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'محادثة الدعم', robots: { index: false, follow: false } };

export default async function TicketPage({ params }: { params: { token: string } }) {
  const db = serviceClient();
  const { data: ticket } = await db.from('tickets').select('*').eq('access_token', params.token).maybeSingle();
  if (!ticket) notFound();

  const { data: messages } = await db
    .from('ticket_messages')
    .select('*')
    .eq('ticket_id', ticket.id)
    .order('created_at', { ascending: true });

  if ((ticket.unread_for_buyer ?? 0) > 0) {
    await db.from('tickets').update({ unread_for_buyer: 0 }).eq('id', ticket.id);
  }

  const open = ticket.status === 'open';

  return (
    <div className="min-h-screen bg-navy pb-16">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href={`/track/${ticket.code}`} className="text-[13px] text-cream/50 hover:text-cream">← طلبك</Link>
        <span className="num text-[12.5px] text-cream/40">{ticket.code}</span>
      </div>

      <div className="container-x max-w-xl pt-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-[22px] font-semibold text-cream">محادثة مع هديتي</h1>
          <span className={`chip ${open ? 'border-[#2E7D5B]/50 bg-[#2E7D5B]/15 text-[#9BE0BE]' : 'border-cream/20 bg-cream/10 text-cream-dim'}`}>
            {open ? 'مفتوحة' : 'مقفولة'}
          </span>
        </div>

        <div className="mt-6 space-y-3">
          {(messages ?? []).length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-navy-soft/40 p-4 text-[13px] text-cream/45">
              اكتب استفسارك وإحنا نرد عليك هنا.
            </p>
          )}
          {(messages ?? []).map((m) => (
            <div key={m.id} className={`flex ${m.author === 'buyer' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-[1.9] ${
                  m.author === 'buyer' ? 'border border-white/10 bg-navy-soft/60 text-cream/85' : 'bg-gold/[0.14] text-cream'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className="mt-1.5 text-[10.5px] text-cream/30">
                  {m.author === 'buyer' ? 'انت' : 'هديتي'} · {formatShortDateTime(m.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {open ? (
          <form action={postBuyerMessage} className="mt-6">
            <input type="hidden" name="token" value={params.token} />
            <textarea name="body" required maxLength={1500} placeholder="اكتب رسالتك..." className="field min-h-[100px] resize-none text-[14px]" />
            <button className="btn-gold mt-3 w-full">ابعت</button>
          </form>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-navy-soft/40 p-5 text-center">
            <p className="text-[13.5px] font-medium text-cream">التذكرة دي مقفولة</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/40">لو محتاج حاجة تانية، كلمنا على واتساب وهنفتحها تاني.</p>
          </div>
        )}
      </div>
    </div>
  );
}
