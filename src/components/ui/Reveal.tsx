'use client';

import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { entranceDelay, EASE_OUT } from '@/lib/motion';

/** Callers' delays are authored as relative steps; they play at this fraction so pages fill in quickly. */
const PACE = 0.5;
/** Start entrances as soon as an element peeks into view, not after it is well inside. */
const VIEW = { once: true, margin: '0px 0px -24px 0px' } as const;

/** Extra delay so entrances play after the intro or a page cut, read once per mount. */
function useEntranceDelay() {
  const [d] = useState(entranceDelay);
  return d;
}

type Props = HTMLMotionProps<'div'> & { delay?: number; y?: number; x?: number; scale?: number; blur?: boolean; as?: 'div' | 'li' | 'p' | 'span' | 'section' | 'article' };

/** One consistent entrance: rise + fade (optionally slide / scale / un-blur), expo-out, once in view. */
export function Reveal({ delay = 0, y = 18, x = 0, scale = 1, blur = false, as = 'div', children, ...rest }: Props) {
  const reduce = useReducedMotion();
  const extra = useEntranceDelay();
  const Comp = motion[as] as typeof motion.div;
  // same initial markup for everyone; MotionConfig skips the transforms for reduced-motion users
  const hidden = { opacity: 0, y, x, scale, ...(blur ? { filter: 'blur(10px)' } : {}) };
  const shown = { opacity: 1, y: 0, x: 0, scale: 1, ...(blur ? { filter: 'blur(0px)' } : {}) };
  return (
    <Comp
      initial={hidden}
      whileInView={shown}
      viewport={VIEW}
      transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE_OUT, delay: delay * PACE + extra }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Line-by-line masked headline reveal. Each line slides up from behind a clip. */
export function MaskedLines({ lines, className = '', lineClassName = '', delay = 0 }: { lines: React.ReactNode[]; className?: string; lineClassName?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const extra = useEntranceDelay();
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${lineClassName}`}
            initial={{ y: '105%', rotate: 2 }}
            whileInView={{ y: '0%', rotate: 0 }}
            viewport={VIEW}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_OUT, delay: delay * PACE + extra + i * 0.06 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Counts up to a number once in view. Non-numeric values render as-is. */
export function CountUp({ value, className = '', duration = 1 }: { value: string | number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, VIEW);
  const reduce = useReducedMotion();
  const extra = useEntranceDelay();
  const str = String(value);
  const m = str.match(/^(\D*)(\d+)(.*)$/);
  const target = m ? Number(m[2]) : 0;
  const [n, setN] = useState(m ? 0 : target);

  useEffect(() => {
    if (!m || !inView) return;
    // reduced motion: a zero-length tween lands on the value at once (same markup as SSR, no hydration mismatch)
    const controls = animate(0, target, { duration: reduce ? 0 : duration, delay: reduce ? 0 : extra, ease: EASE_OUT, onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target, reduce]);

  if (!m) return <span className={className}>{str}</span>;
  return (
    <span ref={ref} className={className} aria-label={str}>
      <span aria-hidden>
        {m[1]}
        {n}
        {m[3]}
      </span>
    </span>
  );
}

/** Gently pulls its child toward the pointer — for primary calls to action. */
export function Magnetic({ children, strength = 0.25, className = '' }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** A hairline that draws itself left→right when it enters view. */
export function LineDraw({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  const extra = useEntranceDelay();
  return (
    <motion.span
      aria-hidden
      className={`block h-px origin-left bg-[var(--rule-strong)] ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: delay * PACE + extra }}
    />
  );
}

