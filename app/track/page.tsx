import Link from 'next/link';
import TrackForm from './TrackForm';

export const metadata = { title: 'تتبّع طلبك' };

export default function TrackPage() {
  return (
    <div className="min-h-screen bg-navy">
      <div className="container-x flex h-[68px] items-center justify-between border-b border-white/[0.06]">
        <Link href="/" className="text-[13px] text-cream/50 hover:text-cream">← الرئيسية</Link>
        <span className="text-[12.5px] text-cream/35">تتبّع</span>
      </div>
      <div className="container-x max-w-md pt-16 text-center">
        <h1 className="font-display text-[28px] font-semibold text-cream">فين طلبك؟</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-cream/45">
          اكتب الكود اللي ظهرلك بعد الطلب — زي HDY-1042.
        </p>
        <TrackForm />
        <p className="mt-8 text-[12px] text-cream/30">
          مش لاقي الكود؟ كلمنا على واتساب من صفحة <Link href="/" className="text-gold-light">الرئيسية</Link>.
        </p>
      </div>
    </div>
  );
}
