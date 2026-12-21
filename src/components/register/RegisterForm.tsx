'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRouteNavigate } from '@/components/brand/RouteTransition';
import { LazyDelegationBench } from '@/components/three/LazyScenes';
import { EASE_OUT } from '@/lib/motion';
import { PARTIES, SCHOOLS, TEAM } from '@/content/event';
import { DELEGATE_FEE, EARLY_BIRD, EARLY_BIRD_SAVING, PLATFORM_FEE, REGULAR_FEE, quote } from '@/lib/pricing';
import { Inclusions } from '@/components/ui/Inclusions';
import { formatINR } from '@/lib/format';
import { ArrowRight, Plus } from '@/components/ui/Icons';

type M = { name: string; rollNo: string; school: string; department: string; phone: string; email: string };
const empty = (): M => ({ name: '', rollNo: '', school: '', department: '', phone: '', email: '' });

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const lbl = 'label text-muted';

export function RegisterForm({ initialParty = '' }: { initialParty?: string }) {
  const navigate = useRouteNavigate();
  const reduce = useReducedMotion();
  const [teamName, setTeamName] = useState('');
  const [party, setParty] = useState(PARTIES.some((p) => p.id === initialParty) ? initialParty : '');
  const [members, setMembers] = useState<M[]>([empty()]);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [busy, setBusy] = useState<null | 'order' | 'pay' | 'verify'>(null);
  const [error, setError] = useState<string | null>(null);
  const q = useMemo(() => quote(members.length), [members.length]);
  const chosen = PARTIES.find((p) => p.id === party);

  // stable keys so add/remove animate the right card
  const [ids, setIds] = useState(() => [1]);
  const [nextId, setNextId] = useState(2);
  const addMember = () => {
    setMembers((ms) => [...ms, empty()]);
    setIds((xs) => [...xs, nextId]);
    setNextId((n) => n + 1);
  };
  const removeMember = (i: number) => {
    setMembers((ms) => ms.filter((_, j) => j !== i));
    setIds((xs) => xs.filter((_, j) => j !== i));
  };

  const setMember = (i: number, k: keyof M, v: string) => setMembers((ms) => ms.map((m, j) => (j === i ? { ...m, [k]: v } : m)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!party) return setError('Choose the party your delegation represents.');
    setBusy('order');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamName, party, members, consent, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not start registration.');

      if (!(await loadCheckout()) || !window.Razorpay) throw new Error('Could not load the payment window. Check your connection and try again.');

      const regId: string = data.registrationId;
      let lastError = '';
      let settled = false;
      setBusy('pay');

      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.order.id,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'Festora · Youth Policy Conclave',
        description: data.description,
        image: `${window.location.origin}/brand/festora-mark-green.png`,
        prefill: data.prefill,
        notes: { registrationId: regId },
        theme: { color: '#2F8A5F' },
        handler: async (r: RazorpayResponse) => {
          settled = true;
          setBusy('verify');
          const v = await fetch('/api/register/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ registrationId: regId, ...r }),
          }).catch(() => null);
          // If verification hiccups, the webhook still confirms; the success page waits for it.
          navigate(`/register/success?id=${encodeURIComponent(regId)}${v?.ok ? '' : '&pending=1'}`);
        },
        modal: {
          ondismiss: async () => {
            if (settled) return;
            const reason = lastError || 'Checkout was closed before payment';
            await fetch('/api/register/failed', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ registrationId: regId, reason }) }).catch(() => {});
            navigate(`/register/failed?id=${encodeURIComponent(regId)}&reason=${encodeURIComponent(reason)}`);
          },
        },
      });
      rzp.on('payment.failed', (r) => {
        lastError = r.error?.description || 'Payment failed';
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setBusy(null);
    }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-10 sm:gap-14 lg:grid-cols-12">
      <div className="space-y-12 sm:space-y-16 lg:col-span-7">
        {/* Delegation */}
        <fieldset>
          <legend className="label mb-6 text-brass">01 · Your delegation</legend>
          <label className="block">
            <span className={lbl}>Delegation name{members.length === 1 ? <span className="normal-case tracking-normal text-muted"> · optional when registering alone</span> : null}</span>
            <input required={members.length > 1} minLength={2} maxLength={60} className="field" value={teamName} onChange={(e) => setTeamName(e.target.value)} autoComplete="off" placeholder="e.g. The Fourth Estate" />
          </label>

          <div className="mt-10">
            <p className={lbl} id="party-label">
              Party you represent
            </p>
            <div role="radiogroup" aria-labelledby="party-label" className="mt-4 grid grid-cols-2 gap-2">
              {PARTIES.map((p) => {
                const on = party === p.id;
                return (
                  <label
                    key={p.id}
                    className={`relative isolate flex cursor-pointer items-center gap-2.5 border px-3 py-2.5 transition-colors sm:gap-3 sm:px-4 sm:py-3.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brass ${on ? 'border-transparent' : 'border-[var(--rule)] hover:border-[var(--rule-strong)]'} ${p.kind === 'movement' ? 'col-span-2' : ''}`}
                  >
                    {on ? <motion.span layoutId="party-pick" className="absolute inset-0 -z-10 border border-brass bg-leather" transition={{ duration: reduce ? 0 : 0.45, ease: EASE_OUT }} /> : null}
                    <input type="radio" name="party" value={p.id} checked={on} onChange={() => setParty(p.id)} className="sr-only" required />
                    <span className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-chamber" style={{ background: p.color, ['--tw-ring-color' as string]: on ? p.color : 'transparent' }} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{p.abbr}</span>
                      <span className="block text-[0.75rem] leading-snug text-muted sm:text-[0.8125rem]">{p.name}</span>
                      {p.kind === 'movement' ? <span className="label mt-1.5 block text-[0.625rem] text-saffron sm:hidden">Movement · not ECI-recognised</span> : null}
                    </span>
                    {p.kind === 'movement' ? <span className="label hidden shrink-0 text-saffron sm:inline">Movement · not ECI-recognised</span> : null}
                  </label>
                );
              })}
            </div>
            <p className="mt-3 text-[0.8125rem] text-muted">Treasury and Opposition benches are allocated by the Secretariat on the day.</p>
          </div>
        </fieldset>

        {/* Delegates */}
        <fieldset>
          <legend className="label mb-6 text-brass">
            02 · Delegates{' '}
            <span className="text-muted">
              ({members.length} of {TEAM.max} · register alone or add up to {TEAM.max - 1} more)
            </span>
          </legend>
          <ol>
            <AnimatePresence initial={false}>
            {members.map((m, i) => (
              <motion.li
                key={ids[i]}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 24, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, height: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="overflow-hidden"
              >
              <div className={`border-t border-[var(--rule-strong)] pt-6 ${i === members.length - 1 ? '' : 'pb-9 sm:pb-12'}`}>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-display text-2xl">{i === 0 ? (members.length === 1 ? 'Delegate' : 'Delegation leader') : `Delegate ${i + 1}`}</p>
                  {i >= TEAM.min ? (
                    <button type="button" onClick={() => removeMember(i)} className="label text-muted hover:text-saffron">
                      Remove
                    </button>
                  ) : null}
                </div>
                {i === 0 ? <p className="mt-1 text-[0.875rem] text-muted">Receives the payment receipt and all delegation updates.</p> : null}
                <div className="mt-5 grid gap-x-6 gap-y-5 sm:mt-6 sm:grid-cols-2 sm:gap-y-7">
                  <label className="block">
                    <span className={lbl}>Full name</span>
                    <input required minLength={2} maxLength={80} className="field" value={m.name} onChange={(e) => setMember(i, 'name', e.target.value)} autoComplete={i === 0 ? 'name' : 'off'} />
                  </label>
                  <label className="block">
                    <span className={lbl}>Roll number</span>
                    <input required minLength={4} maxLength={24} className="field font-mono uppercase" value={m.rollNo} onChange={(e) => setMember(i, 'rollNo', e.target.value)} autoComplete="off" placeholder="2211CS010123" />
                  </label>
                  <label className="block">
                    <span className={lbl}>School</span>
                    <select required className="field" value={m.school} onChange={(e) => setMember(i, 'school', e.target.value)}>
                      <option value="" disabled>
                        Choose a school
                      </option>
                      {SCHOOLS.map((s) => (
                        <option key={s.code} value={`${s.code} · ${s.name}`}>
                          {s.code} · {s.name}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className={lbl}>Department</span>
                    <input required minLength={2} maxLength={80} className="field" value={m.department} onChange={(e) => setMember(i, 'department', e.target.value)} autoComplete="off" placeholder="CSE (AI & ML)" />
                  </label>
                  <label className="block">
                    <span className={lbl}>Mobile number</span>
                    <input required type="tel" inputMode="tel" maxLength={16} className="field" value={m.phone} onChange={(e) => setMember(i, 'phone', e.target.value)} autoComplete={i === 0 ? 'tel' : 'off'} placeholder="98765 43210" />
                  </label>
                  <label className="block">
                    <span className={lbl}>Email</span>
                    <input required type="email" maxLength={120} className="field" value={m.email} onChange={(e) => setMember(i, 'email', e.target.value)} autoComplete={i === 0 ? 'email' : 'off'} placeholder="you@mallareddyuniversity.ac.in" />
                  </label>
                </div>
              </div>
              </motion.li>
            ))}
            </AnimatePresence>
          </ol>
          {members.length < TEAM.max ? (
            <button type="button" onClick={addMember} className="label mt-8 inline-flex sm:mt-10 items-center gap-3 text-brass-soft hover:text-brass">
              <Plus size={12} /> Add delegate
            </button>
          ) : null}
        </fieldset>

        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-4 lg:col-start-9">
        <div className="panel panel-brass lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <div className="tricolour" />
          <div className="relative aspect-[16/9] overflow-hidden border-b border-[var(--rule)] bg-[radial-gradient(ellipse_at_50%_80%,rgba(47,138,95,0.22),transparent_70%)]">
            <LazyDelegationBench count={members.length} color={chosen?.color} />
            <p className="label pointer-events-none absolute bottom-3 left-4 text-muted">
              Your bench · <span className="tabular text-ivory">{members.length}</span> of {TEAM.max}
            </p>
            {chosen ? <p className="label pointer-events-none absolute right-4 top-3" style={{ color: chosen.color }}>{chosen.abbr}</p> : null}
          </div>
          <div className="p-7">
            <p className="label text-brass">Order summary</p>
            {chosen ? (
              <p className="mt-4 flex items-center gap-2 text-[0.9375rem]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: chosen.color }} />
                {teamName || 'Your delegation'} · {chosen.abbr}
              </p>
            ) : null}
            <dl className="mt-6 space-y-3 text-[0.9375rem]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  Passes · {q.size} × {formatINR(DELEGATE_FEE)}
                  {EARLY_BIRD ? (
                    <>
                      {' '}
                      <s className="opacity-70">{formatINR(REGULAR_FEE)}</s>
                    </>
                  ) : null}
                </dt>
                <dd className="tabular">{formatINR(q.tickets)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  Platform fee · {q.size} × {formatINR(PLATFORM_FEE)}
                </dt>
                <dd className="tabular">{formatINR(q.fees)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex items-end justify-between border-t border-[var(--rule-strong)] pt-5">
              <span className="label text-muted">Total</span>
              <span className="relative overflow-hidden font-display text-5xl leading-none tabular">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={q.total} className="block" initial={reduce ? false : { y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
                    {formatINR(q.total)}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
            {EARLY_BIRD ? (
              <p className="mt-3 text-right text-[0.875rem] text-saffron">
                Early bird · you save {formatINR(EARLY_BIRD_SAVING * q.size)}
              </p>
            ) : null}

            <div className="mt-7 border-t border-[var(--rule)] pt-5">
              <p className="label mb-4 text-muted">Included for every delegate</p>
              <Inclusions variant="compact" />
            </div>

            <label className="mt-7 flex items-start gap-3 text-[0.875rem] leading-relaxed text-ivory/90">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#d4af5f]" />
              <span>I agree to follow parliamentary decorum and the Secretariat&apos;s rules, and understand fees are non-refundable and passes non-transferable.</span>
            </label>

            {error ? (
              <p role="alert" className="mt-5 border-l-2 border-saffron pl-3 text-[0.9375rem] text-saffron">
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={!!busy} className="btn-brass mt-7 w-full justify-between disabled:cursor-wait disabled:opacity-70">
              <span>{busy === 'order' ? 'Preparing…' : busy === 'pay' ? 'Complete payment…' : busy === 'verify' ? 'Confirming…' : `Pay ${formatINR(q.total)}`}</span>
              <ArrowRight size={13} />
            </button>
            <p className="label mt-4 text-center text-muted">Secured by Razorpay · UPI, cards, netbanking</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
