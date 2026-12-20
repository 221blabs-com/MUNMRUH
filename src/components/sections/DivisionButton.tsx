'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Gavel } from '@/components/ui/Icons';

/** Asks the 3D House to divide: delegates stand in a wave, then the Chair calls it. */
export function DivisionButton() {
  const [state, setState] = useState<'idle' | 'dividing' | 'carried'>('idle');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const call = () => {
    if (state === 'dividing') return;
    window.dispatchEvent(new Event('chamber:division'));
    setState('dividing');
    timers.current.forEach(clearTimeout);
    timers.current = [window.setTimeout(() => setState('carried'), 3000), window.setTimeout(() => setState('idle'), 6200)];
  };

  return (
    <button type="button" onClick={call} className="group label inline-flex items-center gap-3 py-2 text-ivory/80 transition-colors hover:text-brass-soft" aria-live="polite">
      <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--rule-strong)] transition-colors group-hover:border-brass">
        <motion.span animate={state === 'dividing' ? { rotate: [0, -35, 0, -35, 0] } : { rotate: 0 }} transition={{ duration: 1.1 }} className="origin-bottom-right">
          <Gavel size={15} className="text-brass" />
        </motion.span>
      </span>
      <span className="relative block overflow-hidden whitespace-nowrap text-left">
        {/* invisible sizer: the longest label sets the width, so nothing is clipped */}
        <span aria-hidden className="invisible block">Division! Ayes rising…</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={state} className="absolute inset-0 block" initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ duration: 0.35 }}>
            {state === 'idle' ? 'Call a division' : state === 'dividing' ? 'Division! Ayes rising…' : 'The Ayes have it.'}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
