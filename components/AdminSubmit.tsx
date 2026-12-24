'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';

export default function AdminSubmit({
  children,
  className = '',
  savedLabel = 'اتحفظ ✓',
  pendingLabel = 'بيتحفظ…',
  noteClassName = 'text-[11.5px] text-emerald-300/90',
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  savedLabel?: string;
  pendingLabel?: string;
  noteClassName?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  const [saved, setSaved] = useState(false);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending) {
      setSaved(true);
      const t = setTimeout(() => setSaved(false), 4000);
      wasPending.current = pending;
      return () => clearTimeout(t);
    }
    wasPending.current = pending;
  }, [pending]);

  return (
    <>
      <button
        disabled={pending || disabled}
        aria-busy={pending}
        className={`${className} ${pending ? 'cursor-wait opacity-60' : ''}`}
      >
        {pending ? pendingLabel : children}
      </button>
      {saved && !pending ? <span className={noteClassName}>{savedLabel}</span> : null}
    </>
  );
}
