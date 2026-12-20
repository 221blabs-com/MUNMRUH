'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { FAQ } from '@/content/faq';
import { Reveal } from '@/components/ui/Reveal';
import { EASE_OUT } from '@/lib/motion';

/** Accordion with real height animation; one answer open at a time. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="shell py-[var(--section-y)]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <p className="label text-brass">{FAQ.length} questions</p>
          <p className="mt-4 max-w-[26ch] text-ivory/70">Still unsure? Write to the Secretariat — the address is at the foot of every page.</p>
        </Reveal>
        <div className="border-t border-[var(--rule-strong)] lg:col-span-9">
          {FAQ.map((f, i) => {
            const on = open === i;
            return (
              <Reveal key={f.q} delay={i * 0.04} className="border-b border-[var(--rule-strong)]">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="group flex w-full items-start justify-between gap-6 py-6 text-left font-display text-[1.375rem] leading-snug transition-colors hover:text-brass-soft sm:text-2xl"
                  >
                    <span className="flex gap-4">
                      <span className="mt-1.5 font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                      {f.q}
                    </span>
                    <span aria-hidden className="relative mt-2 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--rule-strong)] transition-colors group-hover:border-brass">
                      <span className="absolute h-px w-2.5 bg-brass" />
                      <span className={`absolute h-2.5 w-px bg-brass transition-transform duration-500 ${on ? 'scale-y-0' : ''}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[62ch] pb-7 pl-9 text-ivory/80">{f.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
