import { PARTIES, TEAM, TEAM_COPY } from '@/content/event';
import type { NewRegistration } from './registrations';

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[6-9]\d{9}$/; // Indian mobile, 10 digits
const ROLL = /^[A-Z0-9][A-Z0-9/-]{3,23}$/;

/** Accepts +91 / 0 prefixes and spaces, returns the bare 10-digit number. */
export const normalisePhone = (v: string) => v.replace(/[\s()-]/g, '').replace(/^(\+?91|0)(?=\d{10}$)/, '');

export function validateRegistration(body: unknown): { ok: true; data: NewRegistration } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  if (clean(b.website, 100)) return { ok: false, error: 'Invalid submission.' }; // honeypot
  let teamName = clean(b.teamName, 60);
  const party = clean(b.party, 20);
  if (!PARTIES.some((p) => p.id === party)) return { ok: false, error: 'Choose the party your delegation represents.' };
  if (b.consent !== true) return { ok: false, error: 'Please accept the code of conduct and fee policy.' };

  const raw = Array.isArray(b.members) ? b.members : [];
  if (raw.length < TEAM.min || raw.length > TEAM.max) return { ok: false, error: `Register ${TEAM_COPY}.` };
  // Someone registering alone may leave the delegation name empty: their own name stands in.
  if (teamName.length < 2 && raw.length === 1) teamName = clean((raw[0] as Record<string, unknown> | null)?.name, 60);
  if (teamName.length < 2) return { ok: false, error: 'Enter a delegation name.' };

  const members = raw.map((m) => {
    const r = (m ?? {}) as Record<string, unknown>;
    return {
      name: clean(r.name, 80),
      rollNo: clean(r.rollNo, 24).toUpperCase().replace(/\s/g, ''),
      school: clean(r.school, 80),
      department: clean(r.department, 80),
      phone: normalisePhone(clean(r.phone, 20)),
      email: clean(r.email, 120).toLowerCase(),
    };
  });

  for (const [i, m] of members.entries()) {
    const who = i === 0 ? (members.length === 1 ? 'Delegate' : 'Delegation leader') : `Delegate ${i + 1}`;
    if (m.name.length < 2) return { ok: false, error: `${who}: enter a full name.` };
    if (!ROLL.test(m.rollNo)) return { ok: false, error: `${who}: enter a valid roll number.` };
    if (m.school.length < 2) return { ok: false, error: `${who}: choose a school.` };
    if (m.department.length < 2) return { ok: false, error: `${who}: enter a department.` };
    if (!PHONE.test(m.phone)) return { ok: false, error: `${who}: enter a valid 10-digit mobile number.` };
    if (!EMAIL.test(m.email)) return { ok: false, error: `${who}: enter a valid email.` };
  }
  if (new Set(members.map((m) => m.email)).size !== members.length) return { ok: false, error: 'Each delegate needs a different email address.' };
  if (new Set(members.map((m) => m.rollNo)).size !== members.length) return { ok: false, error: 'Each delegate needs a different roll number.' };
  return { ok: true, data: { teamName, party, members } };
}
