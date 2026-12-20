import type { Metadata } from 'next';
import { PageShell } from '@/components/ui/PageShell';
import { FindPassForm } from '@/components/register/FindPassForm';

export const metadata: Metadata = { title: 'Find my pass', robots: { index: false } };

export default function FindPassPage() {
  return (
    <PageShell eyebrow="Delegate pass" title="Lost your pass? We'll resend it.">
      <p className="mb-10 max-w-[52ch] text-muted">Passes are only ever sent to the inbox they were registered with.</p>
      <FindPassForm />
    </PageShell>
  );
}
