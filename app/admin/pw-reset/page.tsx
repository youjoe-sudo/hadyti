import crypto from 'crypto';
import { redirect } from 'next/navigation';
import { serviceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'باسورد الإدارة', robots: { index: false, follow: false } };

function verify(t: string) {
  const [expStr, sig] = t.split('.');
  const exp = Number(expStr);
  if (!exp || !sig || Date.now() > exp) return false;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const want = crypto.createHmac('sha256', key).update(`pwreset:${exp}`).digest('hex');
  if (sig.length !== want.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want));
  } catch {
    return false;
  }
}

async function setPassword(formData: FormData) {
  'use server';
  const t = String(formData.get('t') ?? '');
  const pw = String(formData.get('password') ?? '');
  if (!verify(t)) redirect('/admin/pw-reset?e=1');
  if (pw.length < 8) redirect(`/admin/pw-reset?t=${encodeURIComponent(t)}&e=2`);
  const db = serviceClient();
  const email = (process.env.ADMIN_EMAIL ?? '').toLowerCase();
  const { data } = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
  const user = data?.users?.find((u) => (u.email ?? '').toLowerCase() === email);
  if (!user) redirect(`/admin/pw-reset?t=${encodeURIComponent(t)}&e=3`);
  const { error } = await db.auth.admin.updateUserById(user.id, { password: pw });
  if (error) {
    console.error('pw reset', error.message);
    redirect(`/admin/pw-reset?t=${encodeURIComponent(t)}&e=4`);
  }
  redirect('/admin/login?pw=1');
}

export default function PwReset({ searchParams }: { searchParams: { t?: string; e?: string } }) {
  const t = searchParams.t ?? '';
  const ok = verify(t);
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-6">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy-soft/40 p-6">
        <h1 className="text-[17px] font-semibold text-cream">باسورد الإدارة</h1>
        {!ok ? (
          <p className="mt-3 text-[13px] leading-relaxed text-[#E6A3A9]">اللينك ده مش صالح أو انتهت صلاحيته.</p>
        ) : (
          <form action={setPassword} className="mt-4 space-y-3">
            <input type="hidden" name="t" value={t} />
            <input
              name="password"
              type="password"
              dir="ltr"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="الباسورد الجديد"
              className="field !py-2.5 text-[13px]"
            />
            {searchParams.e && (
              <p className="text-[12px] text-[#E6A3A9]">
                {searchParams.e === '2' ? '٨ حروف على الأقل.' : 'حصلت مشكلة. جرّب تاني.'}
              </p>
            )}
            <button className="btn-gold w-full !py-2.5 !text-[13px]">احفظ</button>
          </form>
        )}
      </div>
    </div>
  );
}
