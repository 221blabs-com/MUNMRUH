'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

/** The official poster, tilting toward the pointer like a paper held up to the light. */
export function PosterTilt({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 150, damping: 18 });
  const glare = useTransform(px, [0, 1], ['-30%', '130%']);
  return (
    <div className="mx-auto max-w-md [perspective:1200px]">
      <motion.figure
        className="relative overflow-hidden shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)]"
        style={{ rotateX: rx, rotateY: ry, rotate: -1.5, transformStyle: 'preserve-3d' }}
        onPointerMove={(e) => {
          if (reduce) return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
      >
        {children}
        <motion.span aria-hidden className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent motion-reduce:hidden" style={{ left: glare }} />
      </motion.figure>
      <p className="label mt-5 text-muted">Official poster · Executive Secretariat</p>
    </div>
  );
}
