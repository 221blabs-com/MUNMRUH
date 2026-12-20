'use client';

import { ReactLenis } from 'lenis/react';
import { MotionConfig, useReducedMotion } from 'framer-motion';

/**
 * Same Lenis setup as festora-v1, disabled entirely for reduced-motion users.
 * MotionConfig reducedMotion="user" lets framer drop transform animations for those users
 * itself, so components render identical markup on server and client (no hydration drift).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      {reduce ? (
        children
      ) : (
        <ReactLenis root options={{ lerp: 0.1, smoothWheel: true, anchors: { offset: -72 } }}>
          {children}
        </ReactLenis>
      )}
    </MotionConfig>
  );
}
