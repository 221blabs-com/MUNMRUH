'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { entranceDelay } from '@/lib/motion';

const ROWS = 7;
const round = (v: number) => Math.round(v * 100) / 100;
/** Seat dots for a 2D hemicycle (computed once). */
const SEATS = (() => {
  const out: { x: number; y: number; row: number; k: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    const radius = 120 + r * 26;
    const n = Math.round(14 + r * 4.2);
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (i / (n - 1)) * Math.PI;
      // rounded: server and browser trig differ in the last digits, which would break hydration
      out.push({ x: round(300 + Math.cos(a) * radius), y: round(300 - Math.sin(a) * radius), row: r, k: i / (n - 1) });
    }
  }
  return out;
})();

/** Decorative line-art hemicycle: arcs draw in, then seats light up bench by bench. */
export function Hemicycle({ className = '', accent = '#d4af5f' }: { className?: string; accent?: string }) {
  const reduce = useReducedMotion();
  const [extra] = useState(entranceDelay);
  return (
    <svg viewBox="0 0 600 320" className={className} aria-hidden fill="none">
      {Array.from({ length: ROWS + 1 }, (_, r) => {
        const radius = 107 + r * 26;
        return (
          <motion.path
            key={r}
            d={`M ${300 - radius} 300 A ${radius} ${radius} 0 0 1 ${300 + radius} 300`}
            stroke="rgba(242,234,216,0.12)"
            strokeWidth={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: reduce ? 0 : 0.9, ease: [0.65, 0, 0.35, 1], delay: extra + r * 0.03 }}
          />
        );
      })}
      {SEATS.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={3.2}
          fill={s.k < 0.18 || s.k > 0.82 ? '#2f8a5f' : s.k > 0.44 && s.k < 0.56 ? accent : 'rgba(242,234,216,0.35)'}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: [0.16, 1, 0.3, 1], delay: extra + 0.2 + s.k * 0.45 + s.row * 0.03 }}
          style={{ transformOrigin: `${s.x}px ${s.y}px` }}
        />
      ))}
      <motion.rect x={282} y={284} width={36} height={14} rx={2} fill={accent} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : extra + 0.15, duration: reduce ? 0 : 0.5 }} />
    </svg>
  );
}
