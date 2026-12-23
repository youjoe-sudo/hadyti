import AdminLogin from './AdminLogin';

export const metadata = { title: 'دخول الإدارة', robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-5">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-gold/35 bg-gold/[0.08]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E0B04A" strokeWidth="1.8" strokeLinecap="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
          </div>
          <h1 className="mt-5 font-display text-[22px] font-semibold text-cream">لوحة هديتي</h1>
          <p className="mt-2 text-[12.5px] text-cream/40">الدخول بإيميل الإدارة وكود يوصلك على الإيميل.</p>
        </div>
        <AdminLogin />
      </div>
    </div>
  );
}
