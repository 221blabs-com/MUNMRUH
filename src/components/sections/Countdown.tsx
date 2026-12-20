'use client';

import { useEffect, useState } from 'react';
import { EVENT } from '@/content/event';

const start = Date.parse(EVENT.startsAt);
const end = Date.parse(EVENT.endsAt);

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    ['Days', Math.floor(s / 86400)],
    ['Hrs', Math.floor((s % 86400) / 3600)],
    ['Min', Math.floor((s % 3600) / 60)],
    ['Sec', s % 60],
  ] as const;
}

export function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (now !== null && now >= start) {
    return (
      <p className="label flex items-center gap-2 text-brass-soft">
        <span className={`h-2 w-2 rounded-full ${now < end ? 'live-dot bg-saffron' : 'bg-muted'}`} />
        {now < end ? 'The House is in session' : 'The House has risen · thank you, delegates'}
      </p>
    );
  }

  return (
    <div className="flex items-end gap-5" aria-label="Time until the House sits">
      {parts(now === null ? 0 : start - now).map(([k, v]) => (
        <div key={k}>
          <p className="font-display text-4xl tabular leading-none md:text-5xl">
            {now === null ? '--' : String(v).padStart(2, '0')}
          </p>
          <p className="label mt-2 text-muted">{k}</p>
        </div>
      ))}
    </div>
  );
}
