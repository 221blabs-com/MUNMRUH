'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { useEffect, useState } from 'react';
import { NAV } from '@/content/nav';
import { EVENT } from '@/content/event';
import { ConclaveLockup } from '@/components/ui/Logos';
import { ArrowRight } from '@/components/ui/Icons';
import { FestoraLockup } from '@/components/brand/Festora';
import { EASE_OUT } from '@/lib/motion';

export function Header() {
  const pathname = usePathname();
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  // close the menu on route change (state derived during render, not in an effect)
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    if (open) setOpen(false);
  }

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 320 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  // lock scroll while the menu is open
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, lenis]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const solid = scrolled || open;

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${solid ? 'border-b border-[var(--rule)] bg-chamber/85 backdrop-blur-md' : 'border-b border-transparent'}`}
        animate={{ y: hidden && !open && !reduce ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-4">
          <Link href="/" aria-label="Youth Policy Conclave by Festora — home" className="min-w-0 shrink">
            <ConclaveLockup size={34} />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={`label relative px-3.5 py-2 transition-colors ${isActive(n.href) ? 'text-brass-soft' : 'text-ivory/70 hover:text-ivory'}`}
              >
                {n.label}
                {isActive(n.href) ? <motion.span layoutId="nav-active" className="absolute inset-x-3.5 -bottom-0.5 h-px bg-brass" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/register" className="btn-brass btn-brass--sm group hidden sm:inline-flex">
              Register <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
              className="relative grid h-11 w-11 place-items-center lg:hidden"
            >
              <span className={`absolute h-px w-6 bg-ivory transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1'}`} />
              <span className={`absolute h-px w-6 bg-ivory transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1'}`} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-chamber/97 pt-[var(--header-h)] backdrop-blur-xl lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduce ? 0 : 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="shell flex flex-1 flex-col pb-10 pt-6">
              <ul>
                {[{ href: '/', label: 'The Chamber' }, ...NAV, { href: '/ticket/find', label: 'Find my pass' }].map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.15 + i * 0.05 }}
                    className="border-b border-[var(--rule)]"
                  >
                    <Link href={n.href} className={`flex items-baseline justify-between py-4 font-display text-[1.75rem] ${pathname === n.href ? 'text-brass-soft' : ''}`}>
                      {n.label}
                      <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-auto pt-10">
                <Link href="/register" className="btn-brass w-full justify-between">
                  Register your delegation <ArrowRight size={12} />
                </Link>
                <div className="mt-8 flex items-center justify-between gap-4">
                  <FestoraLockup height={24} />
                  <p className="label text-right text-muted">
                    {EVENT.dateShort}
                    <br />
                    {EVENT.venue}
                  </p>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
