'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TrackForm() {
  const [code, setCode] = useState('');
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const clean = code.trim().toUpperCase();
        if (clean) router.push(`/track/${clean}`);
      }}
      className="mt-7"
    >
      <label className="field-label" htmlFor="code">كود الطلب</label>
      <div className="flex gap-2.5">
        <input
          id="code"
          className="field num text-center text-[17px] tracking-widest"
          placeholder="HDY-1042"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button type="submit" className="btn-gold shrink-0 !px-6">تابع</button>
      </div>
    </form>
  );
}
