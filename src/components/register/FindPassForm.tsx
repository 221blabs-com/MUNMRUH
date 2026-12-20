'use client';

import { useState } from 'react';
import { ArrowRight } from '@/components/ui/Icons';

export function FindPassForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setState('busy');
    const res = await fetch('/api/ticket/find', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Something went wrong.');
      setState('idle');
      return;
    }
    setState('sent');
  }

  if (state === 'sent') {
    return (
      <div className="panel max-w-lg p-8" role="status">
        <p className="label text-brass">Check your inbox</p>
        <p className="mt-4 font-display text-2xl">If that email holds a paid pass, it&apos;s on its way.</p>
        <p className="mt-4 text-muted">It can take a minute — check spam too.</p>
        <button type="button" onClick={() => setState('idle')} className="label link-line mt-6 pb-1 text-muted">
          Try another email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="panel max-w-lg p-8">
      <label className="block">
        <span className="label text-muted">Email you registered with</span>
        <input required type="email" className="field mt-2" value={email} onChange={(e) => setEmail(e.target.value.trim())} autoComplete="email" />
      </label>
      {error ? (
        <p role="alert" className="mt-5 text-[0.9375rem] text-saffron">
          {error}
        </p>
      ) : null}
      <button disabled={state === 'busy'} className="btn-brass mt-8 w-full justify-between disabled:opacity-60">
        <span>{state === 'busy' ? 'Sending…' : 'Email my pass'}</span>
        <ArrowRight size={13} />
      </button>
    </form>
  );
}
