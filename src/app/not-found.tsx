import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="shell flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="label text-brass">404 · Out of order</p>
      <h1 className="mt-6 max-w-[14ch] font-display text-display">That motion isn&apos;t on the paper.</h1>
      <Link href="/" className="btn-ghost mt-10 self-start">
        Back to the House
      </Link>
    </section>
  );
}
