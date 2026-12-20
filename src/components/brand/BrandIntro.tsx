'use client';

import { useEffect, useState } from 'react';
import { FESTORA_PRIMARY, FESTORA_SECONDARY, FESTORA_VIEWBOX } from './festora-paths';
import { FESTORA_TONES, FestoraWordmark } from './Festora';
import { EVENT } from '@/content/event';
import { markIntroDone } from '@/lib/motion';

export const INTRO_KEY = 'festora-intro';
/** How long the full intro holds before it lifts (keep in sync with globals.css). */
export const INTRO_MS = 2600;

/**
 * Festora intro: the mark draws itself in brass, fills in conclave green,
 * the wordmark wipes in, then the curtain lifts. Pure CSS so it plays before
 * hydration; an inline script in <head> skips it for the rest of the session.
 */
export function BrandIntro() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {}
    const seen = document.documentElement.dataset.intro === 'seen';
    const id = window.setTimeout(() => {
      markIntroDone();
      setGone(true);
      window.dispatchEvent(new Event('festora:intro-done'));
    }, seen ? 0 : INTRO_MS + 900);
    return () => window.clearTimeout(id);
  }, []);

  if (gone) return null;
  const t = FESTORA_TONES.green;
  return (
    <div className="brand-intro" aria-hidden>
      <div className="brand-intro__inner">
        <svg viewBox={FESTORA_VIEWBOX} className="brand-intro__mark">
          <path d={FESTORA_PRIMARY} pathLength={1} fillRule="evenodd" className="brand-intro__p1" style={{ ['--fill' as string]: t.primary }} />
          <path d={FESTORA_SECONDARY} pathLength={1} fillRule="evenodd" className="brand-intro__p2" style={{ ['--fill' as string]: t.secondary }} />
        </svg>
        <span className="brand-intro__word">
          <FestoraWordmark height={26} label={false} className="text-brass-soft" />
        </span>
        <span className="brand-intro__bar" />
        <span className="brand-intro__presents label">
          presents · {EVENT.fullName}
        </span>
      </div>
    </div>
  );
}

/** Runs in <head>: if the intro already played this session, hide it before first paint. */
export const INTRO_HEAD_SCRIPT = `try{if(sessionStorage.getItem('${INTRO_KEY}'))document.documentElement.dataset.intro='seen'}catch(e){}`;
