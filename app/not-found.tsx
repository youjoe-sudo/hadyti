import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-6 text-center">
      <div>
        <p className="font-display text-[56px] font-semibold text-gold/30">٤٠٤</p>
        <h1 className="mt-2 font-display text-[22px] font-semibold text-cream">الصفحة دي مش موجودة</h1>
        <p className="mt-2 text-[13px] text-cream/40">يمكن اللينك قديم أو اتغير.</p>
        <Link href="/" className="btn-gold mt-7">ارجع للرئيسية</Link>
      </div>
    </div>
  );
}
