'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { NAV } from '@/content/nav';
import { ConclaveLockup } from '@/components/ui/Logos';
import { ArrowRight } from '@/components/ui/Icons';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'border-b border-[var(--rule)] bg-chamber/85 backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" aria-label="Youth Policy Conclave — home" onClick={() => setOpen(false)}>
          <ConclaveLockup />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="label text-ivory/75 transition-colors hover:text-brass-soft">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/register" className="btn-brass btn-brass--sm hidden sm:inline-flex">
            Register <ArrowRight size={12} />
          </Link>
          <button type="button" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)} className="label px-2 py-2 text-ivory lg:hidden">
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" aria-label="Mobile" className="shell border-t border-[var(--rule)] pb-8 pt-4 lg:hidden">
          <ul className="space-y-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block py-3 font-display text-2xl">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/register" onClick={() => setOpen(false)} className="btn-brass mt-6 w-full justify-between">
            Register your delegation <ArrowRight size={12} />
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
