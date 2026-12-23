'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { setSessionFromTokens } from './actions';

export default function ConfirmClient() {
  const [state, setState] = useState<'working' | 'error'>('working');
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const params = new URLSearchParams(hash);
    const access = params.get('access_token');
    const refresh = params.get('refresh_token');

    if (!access || !refresh) {
      setState('error');
      return;
    }

    setSessionFromTokens(access, refresh).then((res) => {
      if (res.ok) {
        router.replace('/admin');
      } else {
        setState('error');
      }
    });
  }, [router]);

  return (
    <div className="grid min-h-screen place-items-center bg-navy px-6 text-center">
      <div>
        {state === 'working' ? (
          <>
            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
            <p className="mt-5 text-[14px] text-cream/60">بندخّلك على اللوحة...</p>
          </>
        ) : (
          <>
            <p className="text-[15px] text-cream">اللينك ده انتهت صلاحيته أو اتستخدم قبل كده.</p>
            <a href="/admin/login" className="btn-gold mt-5 inline-flex">جرّب تاني</a>
          </>
        )}
      </div>
    </div>
  );
}
