import { INCLUSIONS } from '@/content/event';
import { Certificate, Cup, KitBag } from '@/components/ui/Icons';

const ICONS = { kit: KitBag, certificate: Certificate, refreshments: Cup } as const;

/** "What every delegate gets" — tiles (default) or a compact list for the order summary. */
export function Inclusions({ variant = 'tiles' }: { variant?: 'tiles' | 'compact' }) {
  if (variant === 'compact') {
    return (
      <ul className="space-y-2.5 text-[0.9375rem]">
        {INCLUSIONS.map(({ key, title }) => {
          const Icon = ICONS[key];
          return (
            <li key={key} className="flex items-center gap-3">
              <Icon size={18} className="shrink-0 text-brass" />
              {title}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {INCLUSIONS.map(({ key, title, detail }) => {
        const Icon = ICONS[key];
        return (
          <li key={key} className="panel p-5">
            <Icon size={26} className="text-brass" />
            <p className="mt-4 font-display text-xl leading-tight">{title}</p>
            <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">{detail}</p>
          </li>
        );
      })}
    </ul>
  );
}
