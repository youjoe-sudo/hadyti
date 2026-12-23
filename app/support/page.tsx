import Link from 'next/link';
import SupportForm from './SupportForm';

export const metadata = { title: 'الدعم', robots: { index: false, follow: false } };

export default function SupportPage({ searchParams }: { searchParams: { code?: string } }) {
  return (
    <div className="min-h-screen bg-navy">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/" className="text-[13px] text-cream/50 hover:text-cream">← الرئيسية</Link>
        <span className="text-[12.5px] text-cream/35">الدعم</span>
      </div>
      <div className="container-x max-w-md pt-14">
        <h1 className="font-display text-[26px] font-semibold text-cream">عندك استفسار عن طلبك؟</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-cream/45">
          اكتب كود الطلب والرقم اللي طلبت بيه، وهنفتحلك محادثة معانا.
        </p>
        <SupportForm defaultCode={searchParams.code ?? ''} />
      </div>
    </div>
  );
}
