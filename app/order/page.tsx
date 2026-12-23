import Link from 'next/link';
import OrderWizard from './OrderWizard';

export const metadata = { title: 'اطلب هديتك' };

export default function OrderPage({ searchParams }: { searchParams: { package?: string } }) {
  return (
    <div>
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/" className="text-[13px] text-cream/50 transition-colors hover:text-cream">
          ← رجوع للرئيسية
        </Link>
        <span className="text-[12.5px] text-cream/35">هديتي</span>
      </div>
      <OrderWizard initialPackage={searchParams.package} />
    </div>
  );
}
