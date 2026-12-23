'use client';

import { useState } from 'react';

export default function CopyButton({ value, label = 'انسخ' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`rounded-xl border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
        copied ? 'border-[#2E7D5B]/60 bg-[#2E7D5B]/20 text-[#9BE0BE]' : 'border-white/15 text-cream/60 hover:border-gold/50 hover:text-gold-light'
      }`}
    >
      {copied ? 'اتنسخ ✓' : label}
    </button>
  );
}
