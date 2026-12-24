'use client';

import { useEffect, useRef, useState } from 'react';
import { formatShortDateTime } from '@/lib/cairo';

export type ThreadMessage = { id: string; author: 'buyer' | 'admin' | string; body: string; created_at: string };
type Local = ThreadMessage & { pending?: boolean; failed?: boolean };

export default function TicketThread({
  endpoint,
  viewer,
  initial,
  open,
  placeholder = 'اكتب رسالتك...',
}: {
  endpoint: string;
  viewer: 'buyer' | 'admin';
  initial: ThreadMessage[];
  open: boolean;
  placeholder?: string;
}) {
  const [messages, setMessages] = useState<Local[]>(initial);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(open);
  const box = useRef<HTMLDivElement>(null);

  function scrollToEnd() {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }

  useEffect(() => {
    scrollToEnd();
  }, []);

  // near-realtime: pick up the other side's messages without a refresh
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch(`${endpoint}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as { messages?: ThreadMessage[]; status?: string };
        if (!alive || !json.messages) return;
        setMessages((prev) => {
          const pending = prev.filter((m) => m.pending || m.failed);
          const server = json.messages as Local[];
          return [...server, ...pending];
        });
        if (json.status) setIsOpen(json.status === 'open');
      } catch {
        /* ignore */
      }
    };
    tick();
    const id = setInterval(tick, 2500);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [endpoint]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text || busy) return;
    const tempId = `tmp-${Date.now()}`;
    setValue('');
    setError(null);
    setBusy(true);
    setMessages((prev) => [
      ...prev,
      { id: tempId, author: viewer, body: text, created_at: new Date().toISOString(), pending: true },
    ]);
    requestAnimationFrame(scrollToEnd);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: text }),
      });
      if (!res.ok) throw new Error('send');
      const json = (await res.json()) as { message: ThreadMessage };
      setMessages((prev) => prev.map((m) => (m.id === tempId ? json.message : m)));
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, pending: false, failed: true } : m)));
      setError('الرسالة ما اتبعتتش. جرّب تاني.');
      setValue(text);
    } finally {
      setBusy(false);
      requestAnimationFrame(scrollToEnd);
    }
  }

  return (
    <div>
      <div ref={box} className="max-h-[58vh] space-y-3 overflow-y-auto pb-2">
        {messages.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-navy-soft/40 p-4 text-[13px] text-cream/45">
            اكتب استفسارك وإحنا نرد عليك هنا.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.author === viewer;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13.5px] leading-[1.9] ${
                  mine ? 'border border-white/10 bg-navy-soft/60 text-cream/85' : 'bg-gold/[0.14] text-cream'
                } ${m.pending ? 'opacity-60' : ''} ${m.failed ? 'border-[#8C2F39]/60' : ''}`}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className="mt-1.5 text-[10.5px] text-cream/30">
                  {m.pending ? 'بيتبعت…' : m.failed ? 'مش اتبعتت' : `${viewer === 'buyer' ? (mine ? 'انت' : 'هديتي') : mine ? 'انت' : 'العميل'} · ${formatShortDateTime(m.created_at)}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && <p className="mt-2 text-[12px] text-[#E6A3A9]">{error}</p>}

      {isOpen ? (
        <form onSubmit={send} className="mt-4">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send(e as unknown as React.FormEvent);
              }
            }}
            maxLength={1500}
            placeholder={placeholder}
            className="field min-h-[92px] resize-none text-[14px]"
          />
          <button disabled={busy || !value.trim()} className="btn-gold mt-3 w-full disabled:opacity-60">
            {busy ? 'بيتبعت…' : 'ابعت'}
          </button>
        </form>
      ) : (
        <div className="mt-4 rounded-2xl border border-white/10 bg-navy-soft/40 p-5 text-center">
          <p className="text-[13.5px] font-medium text-cream">التذكرة دي مقفولة</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/40">لو محتاج حاجة تانية، كلمنا على واتساب وهنفتحها تاني.</p>
        </div>
      )}
    </div>
  );
}
