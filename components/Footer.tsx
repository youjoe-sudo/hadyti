import Link from 'next/link';
import Image from 'next/image';
import { BRAND } from '@/lib/brand';
import Heart from '@/components/Heart';

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-navy-deep">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Image src="/wordmark.png" alt="هديتي" width={140} height={52} className="h-11 w-auto" />
          <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-cream/45">
            هدايا رقمية بتتصمم بإيد، بتفتح في اللحظة اللي تختارها.
          </p>
        </div>

        <div className="text-[14px]">
          <h4 className="mb-4 text-[13px] font-semibold tracking-wide text-gold/80">الموقع</h4>
          <ul className="space-y-2.5 text-cream/55">
            <li><Link href="/order" className="hover:text-cream">اطلب هدية</Link></li>
            <li><Link href="/track" className="hover:text-cream">تتبّع طلبك</Link></li>
            <li><a href="/#packages" className="hover:text-cream">الباقات والأسعار</a></li>
            <li><a href="/#faq" className="hover:text-cream">أسئلة متكررة</a></li>
          </ul>
        </div>

        <div className="text-[14px]">
          <h4 className="mb-4 text-[13px] font-semibold tracking-wide text-gold/80">تواصل معانا</h4>
          <ul className="space-y-2.5 text-cream/55">
            <li dir="ltr" className="text-right"><a href={`https://wa.me/2${BRAND.vodafoneCash}`} className="hover:text-cream">{BRAND.vodafoneCash}</a></li>
            <li dir="ltr" className="text-right"><a href={`mailto:${BRAND.email}`} className="hover:text-cream">{BRAND.email}</a></li>
            <li dir="ltr" className="text-right"><a href={BRAND.instagram} className="hover:text-cream">{BRAND.handle}</a></li>
          </ul>
        </div>
      </div>

      <div className="container-x flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] py-6 text-[12px] text-cream/35 sm:flex-row">
        <span>© {new Date().getFullYear()} هديتي — كل الحقوق محفوظة.</span>
        <span>اتعملت في مصر <Heart /></span>
      </div>
    </footer>
  );
}
