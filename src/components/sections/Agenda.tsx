'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { AGENDA } from '@/content/event';
import { Reveal } from '@/components/ui/Reveal';

/** The order of business as a timeline; the brass line follows your scroll. */
export function Agenda() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="shell py-[var(--section-y)]">
      <ol ref={ref} className="relative ml-1.5 sm:ml-0">
        {/* the rail */}
        <span aria-hidden className="absolute bottom-2 left-0 top-2 w-px bg-[var(--rule-strong)] md:left-[calc(16.666%+1rem)]" />
        <motion.span aria-hidden className="absolute bottom-2 left-0 top-2 w-px origin-top bg-gradient-to-b from-brass via-brass to-saffron md:left-[calc(16.666%+1rem)]" style={{ scaleY: progress }} />
        {AGENDA.map((a) => (
          <li key={a.time} className={`relative grid grid-cols-[minmax(0,1fr)] gap-2 py-8 pl-8 md:grid-cols-12 md:gap-8 md:pl-0 ${a.kind === 'break' ? 'opacity-60' : ''}`}>
            <Reveal x={-12} y={0} className="md:col-span-2">
              <p className="font-mono text-sm tabular text-brass md:pt-2">{a.time}</p>
            </Reveal>
            {/* node on the rail */}
            <Reveal scale={0} y={0} delay={0.1} className="absolute left-0 top-[2.35rem] -translate-x-1/2 md:left-[calc(16.666%+1rem)] md:top-[2.9rem]">
              <span className={`block rounded-full ring-4 ring-chamber ${a.kind === 'session' ? 'h-3.5 w-3.5 bg-saffron' : a.kind === 'break' ? 'h-2 w-2 bg-muted' : 'h-2.5 w-2.5 bg-brass'}`} />
            </Reveal>
            <div className="md:col-span-10 md:col-start-3 md:grid md:grid-cols-10 md:gap-8 md:pl-8">
              <Reveal delay={0.06} className="md:col-span-5">
                <p className="label text-muted">{a.kind === 'session' ? 'The House sits' : a.kind === 'break' ? 'Recess' : 'Ceremony'}</p>
                <h3 className={`mt-2 font-display ${a.kind === 'session' ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>{a.title}</h3>
              </Reveal>
              <Reveal delay={0.12} className="mt-3 md:col-span-5 md:mt-7">
                <p className="text-ivory/75">{a.detail}</p>
              </Reveal>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
