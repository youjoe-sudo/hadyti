import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';
import TicketThread, { type ThreadMessage } from '@/components/TicketThread';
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

        <div className="mt-6">
          <TicketThread
            endpoint={`/api/support/${params.token}/messages`}
            viewer="buyer"
            initial={(messages ?? []) as ThreadMessage[]}
            open={open}
          />
        </div>
      </div>
    </div>
  );
}
