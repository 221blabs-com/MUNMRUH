'use client';

import dynamic from 'next/dynamic';

/** WebGL scenes load client-side only, after the page shell has painted. */
export const LazyChamber = dynamic(() => import('./ChamberScene').then((m) => m.ChamberScene), { ssr: false });
export const LazyHouseMap = dynamic(() => import('./HouseMap').then((m) => m.HouseMap), {
  ssr: false,
  loading: () => <div className="aspect-[16/10] w-full animate-pulse bg-bench/50" />,
});
