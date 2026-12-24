import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { serviceClient } from '@/lib/supabase';
import { formatShortDateTime } from '@/lib/cairo';
import { replyTicket, setTicketStatus } from '../../actions';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';
export const metadata = { title: 'تذكرة', robots: { index: false, follow: false } };

export default async function AdminTicketPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const db = serviceClient();
  const { data: ticket } = await db.from('tickets').select('*').eq('id', params.id).maybeSingle();
  if (!ticket) notFound();

  const { data: messages } = await db
    .from('ticket_messages')
    .select('*')
    .eq('ticket_id', ticket.id)
    .order('created_at', { ascending: true });

  if ((ticket.unread_for_admin ?? 0) > 0) {
    await db.from('tickets').update({ unread_for_admin: 0 }).eq('id', ticket.id);
  }

  return (
    <div className="min-h-screen bg-navy pb-20">
      <div className="border-b border-white/[0.06] bg-navy-deep/60">
        <div className="container-x flex h-[68px] items-center justify-between">
          <Link href="/admin/tickets" className="text-[13px] text-cream/50 hover:text-cream">← التذاكر</Link>
          <div className="flex items-center gap-3 text-[12.5px]">
            <Link href={`/admin/orders?q=${ticket.code}`} className="num text-gold-light">{ticket.code}</Link>
            <form action={setTicketStatus}>
              <input type="hidden" name="ticket_id" value={ticket.id} />
              <input type="hidden" name="status" value={ticket.status === 'open' ? 'closed' : 'open'} />
              <button className="rounded-xl border border-white/15 px-3 py-1.5 text-[12px] text-cream/60 hover:border-gold/50 hover:text-gold-light">
                {ticket.status === 'open' ? 'اقفل التذكرة' : 'افتحها تاني'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="container-x max-w-2xl pt-8">
        <p className="text-[12.5px] text-cream/40" dir="ltr">{ticket.phone}</p>

        <div className="mt-5 space-y-3">
          {(messages ?? []).map((m) => (
            <div key={m.id} className={`flex ${m.author === 'admin' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-[1.9] ${m.author === 'admin' ? 'bg-gold/[0.14] text-cream' : 'border border-white/10 bg-navy-soft/60 text-cream/85'}`}>
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className="mt-1.5 text-[10.5px] text-cream/30">{m.author === 'admin' ? 'انت' : 'العميل'} · {formatShortDateTime(m.created_at)}</p>
              </div>
            </div>
          ))}
        </div>

        <form action={replyTicket} className="mt-6">
          <input type="hidden" name="ticket_id" value={ticket.id} />
          <textarea name="body" required placeholder="ردك..." className="field min-h-[110px] resize-none text-[14px]" />
          <button className="btn-gold mt-3 w-full">ابعت الرد</button>
        </form>
      </div>
    </div>
  );
}
