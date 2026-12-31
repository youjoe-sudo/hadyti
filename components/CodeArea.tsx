'use client';

import { useRef, useState } from 'react';

/** A plain, dependable HTML editor: line numbers, a tall dark canvas, tab support. */
export default function CodeArea({ name, defaultValue = '' }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const area = useRef<HTMLTextAreaElement | null>(null);
  const gutter = useRef<HTMLDivElement | null>(null);
  const lines = value.split('\n').length;

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${value.slice(0, start)}  ${value.slice(end)}`;
    setValue(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 2;
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B0F18]" dir="ltr">
      <div className="flex max-h-[70vh] min-h-[46vh]">
        <div
          ref={gutter}
          aria-hidden
          className="select-none overflow-hidden border-r border-white/10 bg-white/[0.03] px-2.5 py-3 text-right font-mono text-[12px] leading-[1.65] text-cream/25"
        >
          {Array.from({ length: lines }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={area}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={(e) => {
            if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
          }}
          spellCheck={false}
          wrap="off"
          placeholder="<!doctype html>"
          className="flex-1 resize-none bg-transparent px-3 py-3 font-mono text-[12px] leading-[1.65] text-[#F0D9A8] outline-none placeholder:text-cream/20"
        />
      </div>
      <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-3 py-1.5 text-[11px] text-cream/35">
        <span>{lines} سطر · {value.length} حرف</span>
        <span>HTML</span>
      </div>
    </div>
  );
}
