'use client';

import { useState } from 'react';
import { openTicket } from './actions';

export default function SupportForm({ defaultCode }: { defaultCode: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(fd: FormData) {
    setBusy(true);
    setError(null);
    const res = await openTicket(fd);
    if (res && 'error' in res) {
      setError(res.error);
      setBusy(false);
    }
  }

  return (
    <form action={submit} className="mt-7 space-y-3">
      <div>
        <label className="field-label" htmlFor="code">كود الطلب</label>
        <input id="code" name="code" defaultValue={defaultCode} dir="ltr" className="field num text-center tracking-widest" placeholder="HDY-1042" />
      </div>
      <div>
        <label className="field-label" htmlFor="phone">رقم الموبايل اللي طلبت بيه</label>
        <input id="phone" name="phone" dir="ltr" inputMode="tel" className="field num" placeholder="01xxxxxxxxx" />
      </div>
      {error && <p className="text-[12.5px] text-[#E6A3A9]">{error}</p>}
      <button type="submit" disabled={busy} className="btn-gold w-full disabled:opacity-60">
        {busy ? 'بنفتح المحادثة...' : 'افتح محادثة'}
      </button>
    </form>
  );
}
