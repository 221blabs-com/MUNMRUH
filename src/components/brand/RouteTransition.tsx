'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { markNavigated } from '@/lib/motion';

type BarState = 'idle' | 'lead' | 'done';
/** How long the outgoing page lingers (the L-cut) before the route changes. */
const OUT_MS = 240;

const NavContext = createContext<(href: string, opts?: { replace?: boolean }) => void>(() => {});
/** Navigate with the page cut (for programmatic navigation). */
export const useRouteNavigate = () => useContext(NavContext);

function shouldIntercept(a: HTMLAnchorElement, e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download') || a.dataset.noTransition !== undefined) return null;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  // same page (incl. hash jumps on the same page): let the browser / Lenis handle it
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null;
  return url.pathname + url.search + url.hash;
}

const setRoute = (v: 'out' | null) => {
  if (v) document.documentElement.dataset.route = v;
  else delete document.documentElement.dataset.route;
};

/**
 * Page-to-page transitions as a J/L cut, the way film editors overlap a scene change:
 * the old page lingers and dims (L-cut) while a thin bar for the next page leads in
 * ahead of the picture (J-cut); then a clean cut and the new page rises in (template.tsx).
 * The old page stays on screen until the new one is ready, so there is no spinner.
 */
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [bar, setBar] = useState<BarState>('idle');
  const pending = useRef<string | null>(null);
  const timers = useRef<number[]>([]);
  const lastPath = useRef(pathname);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const navigate = useCallback(
    (href: string, opts?: { replace?: boolean }) => {
      markNavigated();
      const go = () => (opts?.replace ? router.replace(href, { scroll: false }) : router.push(href, { scroll: false }));
      pending.current = href;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        go();
        return;
      }
      clear();
      setBar('lead');
      setRoute('out');
      timers.current.push(window.setTimeout(go, OUT_MS));
      // never leave the page dimmed if the route doesn't change
      timers.current.push(
        window.setTimeout(() => {
          setRoute(null);
          setBar('done');
        }, OUT_MS + 8000),
      );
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

  // the new route has rendered: cut to it at the top (or its hash)
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    markNavigated();
    const ours = pending.current !== null;
    const hash = pending.current?.split('#')[1];
    pending.current = null;
    clear();
    setRoute(null);
    setBar((b) => (b === 'idle' ? 'idle' : 'done'));
    timers.current.push(window.setTimeout(() => setBar('idle'), 700));
    if (!ours) return; // back/forward: let the browser restore scroll
    const target = hash ? document.getElementById(hash) : null;
    if (target) {
      if (lenis) lenis.scrollTo(target, { immediate: true, offset: -72 });
      else target.scrollIntoView();
    } else if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenis]);

  useEffect(
    () => () => {
      clear();
      setRoute(null);
    },
    [],
  );

  return (
    <NavContext.Provider value={navigate}>
      {children}
      <div className="route-bar" data-state={bar} aria-hidden />
    </NavContext.Provider>
  );
}
