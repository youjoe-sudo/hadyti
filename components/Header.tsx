'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function Header() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid ? 'border-b border-white/[0.06] bg-navy/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/wordmark.png" alt="هديتي" width={132} height={50} priority className="h-10 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 text-[14px] text-cream/65 md:flex">
          <a href="/#how" className="transition-colors hover:text-cream">إزاي بتشتغل</a>
          <a href="/#packages" className="transition-colors hover:text-cream">الباقات</a>
          <a href="/#examples" className="transition-colors hover:text-cream">أمثلة</a>
          <Link href="/track" className="transition-colors hover:text-cream">تتبّع طلبك</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/track" className="text-[13px] text-cream/60 transition-colors hover:text-cream md:hidden">
            تتبّع
          </Link>
          <Link href="/order" className="btn-gold !px-5 !py-2.5 !text-[13px]">
            اطلب هديتك
          </Link>
        </div>
      </div>
    </header>
  );
}
