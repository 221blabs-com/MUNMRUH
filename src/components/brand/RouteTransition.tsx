'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { FestoraMark } from './Festora';
import { routeLabel } from '@/content/nav';
import { markNavigated } from '@/lib/motion';

type Phase = 'idle' | 'cover' | 'reveal';
const COVER_MS = 560;
const REVEAL_MS = 820;

const NavContext = createContext<(href: string, opts?: { replace?: boolean }) => void>(() => {});
/** Navigate with the Festora curtain (for programmatic navigation). */
export const useCurtainNavigate = () => useContext(NavContext);

function shouldIntercept(a: HTMLAnchorElement, e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download') || a.dataset.noCurtain !== undefined) return null;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  // same page (incl. hash jumps on the same page): let the browser / Lenis handle it
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return url.pathname + url.search + url.hash;
}

/**
 * Page-to-page transitions: a green curtain with the Festora mark rises over
 * the old page, the route changes underneath, then the curtain lifts away.
 */
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [phase, setPhase] = useState<Phase>('idle');
  const [label, setLabel] = useState('');
  const pending = useRef<string | null>(null);
  const timers = useRef<number[]>([]);
  const lastPath = useRef(pathname);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const navigate = useCallback(
    (href: string, opts?: { replace?: boolean }) => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        markNavigated();
        if (opts?.replace) router.replace(href);
        else router.push(href);
        return;
      }
      clear();
      markNavigated();
      pending.current = href;
      setLabel(routeLabel(new URL(href, window.location.href).pathname));
      setPhase('cover');
      timers.current.push(
        window.setTimeout(() => {
          if (opts?.replace) router.replace(href, { scroll: false });
          else router.push(href, { scroll: false });
        }, COVER_MS),
      );
      // never leave the curtain down if the route doesn't change (e.g. same path)
      timers.current.push(window.setTimeout(() => setPhase((p) => (p === 'cover' ? 'reveal' : p)), COVER_MS + 6000));
    },
    [router],
  );

  // intercept internal link clicks
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      const href = shouldIntercept(a as HTMLAnchorElement, e);
      if (!href) return;
      e.preventDefault();
      navigate(href);
    };
    const onPop = () => markNavigated();
    // capture phase: runs before next/link's own handler, which then sees defaultPrevented and stands down
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, [navigate]);

  // the new route has rendered underneath: jump to top (or hash), lift the curtain
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    markNavigated();
    const ours = pending.current !== null;
    const hash = pending.current?.split('#')[1];
    pending.current = null;
    if (!ours) return; // back/forward: let the browser restore scroll
    const target = hash ? document.getElementById(hash) : null;
    if (target) {
      if (lenis) lenis.scrollTo(target, { immediate: true, offset: -72 });
      else target.scrollIntoView();
    } else if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    clear();
    setPhase((p) => (p === 'idle' ? 'idle' : 'reveal'));
    timers.current.push(window.setTimeout(() => setPhase('idle'), REVEAL_MS));
  }, [pathname, lenis]);

  useEffect(() => () => clear(), []);

  return (
    <NavContext.Provider value={navigate}>
      {children}
      <div className="route-curtain" data-phase={phase} aria-hidden={phase === 'idle'}>
        <div className="route-curtain__panel">
          <div className="route-curtain__content">
            <span className="route-curtain__pulse">
              <FestoraMark height={64} />
            </span>
            <span className="font-display text-2xl text-ivory">{label}</span>
            <span className="label text-muted">Festora · Youth Policy Conclave</span>
          </div>
        </div>
      </div>
    </NavContext.Provider>
  );
}
