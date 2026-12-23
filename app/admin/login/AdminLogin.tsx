'use client';

import { useState } from 'react';
import { requestCode, verifyCode } from '../actions';

export default function AdminLogin() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set('email', email);
    const res = await requestCode(fd);
    setBusy(false);
    if ('error' in res && res.error) setError(res.error);
    else setStep('code');
  }

  async function verify() {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set('email', email);
    fd.set('token', token);
    const res = await verifyCode(fd);
    setBusy(false);
    if (res && 'error' in res && res.error) setError(res.error);
  }

  return (
    <div className="mt-8">
      {step === 'email' ? (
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
          <button type="button" onClick={send} disabled={busy || !email} className="btn-gold mt-4 w-full disabled:opacity-50">
            {busy ? 'بنبعت...' : 'ابعت الكود'}
          </button>
        </div>
      ) : (
        <div>
          <p className="mb-3 text-[12.5px] text-cream/45">
            بعتنالك كود على <span dir="ltr" className="text-cream/70">{email}</span>
          </p>
          <input
            className="field num text-center text-[20px] tracking-[0.4em]"
            dir="ltr"
            inputMode="numeric"
            maxLength={6}
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
          />
          <button type="button" onClick={verify} disabled={busy || token.length !== 6} className="btn-gold mt-4 w-full disabled:opacity-50">
            {busy ? 'بنتأكد...' : 'دخول'}
          </button>
          <button type="button" onClick={() => setStep('email')} className="mt-3 w-full text-[12px] text-cream/35 hover:text-cream/60">
            غيّر الإيميل
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-center text-[12.5px] text-[#E6A3A9]">{error}</p>}
    </div>
  );
}
