import { STATS } from '@/content/event';
import { CountUp, Reveal } from '@/components/ui/Reveal';

export function Stats({ className = '' }: { className?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-px overflow-hidden bg-[var(--rule)] md:grid-cols-4 ${className}`}>
      {STATS.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.07} className="group relative bg-chamber p-6 transition-colors duration-500 hover:bg-bench md:p-8">
          <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-brass transition-transform duration-700 group-hover:scale-x-100" />
          <p className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-none text-brass-soft tabular">
            <CountUp value={s.value} />
          </p>
          <p className="label mt-3 text-muted">{s.label}</p>
        </Reveal>
      ))}
    </div>
  );
}
