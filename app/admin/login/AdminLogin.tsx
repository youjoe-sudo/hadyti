'use client';

import { useState } from 'react';
import { loginWithPassword } from '../actions';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set('email', email);
    fd.set('password', password);
    const res = await loginWithPassword(fd);
    setBusy(false);
    if (res && 'error' in res && res.error) setError(res.error);
  }

  return (
    <div className="mt-8 space-y-3">
      <div>
        <label className="field-label" htmlFor="email">إيميل الإدارة</label>
        <input
          id="email"
          type="email"
          dir="ltr"
          className="field text-left"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label className="field-label" htmlFor="password">الباسورد</label>
        <input
          id="password"
          type="password"
          dir="ltr"
          className="field text-left"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </div>
      <button type="button" onClick={submit} disabled={busy || !email || !password} className="btn-gold mt-2 w-full disabled:opacity-50">
        {busy ? 'بندخل...' : 'دخول'}
      </button>
      {error && <p className="text-center text-[12.5px] text-[#E6A3A9]">{error}</p>}
    </div>
  );
}
