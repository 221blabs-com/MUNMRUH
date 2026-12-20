'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { hasNavigated } from '@/lib/motion';

/**
 * Every route after the first enters as the curtain lifts: a short rise and fade.
 * The first page load renders straight away (the Festora intro covers it), so
 * server HTML is never hidden.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animateIn = !reduce && hasNavigated();
  return (
    <motion.div initial={animateIn ? { opacity: 0, y: 28 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}>
      {children}
    </motion.div>
  );
}
