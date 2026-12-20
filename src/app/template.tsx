'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { hasNavigated } from '@/lib/motion';

/**
 * The incoming half of the J/L cut: every route after the first rises in right on
 * the cut. The first page load renders straight away (the Festora intro covers it),
 * so server HTML is never hidden.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animateIn = !reduce && hasNavigated();
  return (
    <motion.div initial={animateIn ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
