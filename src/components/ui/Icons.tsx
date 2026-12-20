type IconProps = { className?: string; size?: number };

export function ArrowRight({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowUpRight({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 12.5l9-9M5 3.5h7.5V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function ArrowDown({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 1v13M3 9l5 5 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function Plus({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}


export function Gavel({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 3l7 7M11 6l7 7M12.5 4.5l-5 5 7 7 5-5M9 12l-6.5 6.5a1.4 1.4 0 0 0 2 2L11 14M3 21h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const line = { stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Delegate kit: a tote bag. */
export function KitBag({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 8h15l-1.2 12.5H5.7L4.5 8z" {...line} />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" {...line} />
    </svg>
  );
}

/** Certificate: a page with a seal and ribbon. */
export function Certificate({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13 18H4.5V4h15v8" {...line} />
      <path d="M8 8.5h8M8 12h4" {...line} />
      <circle cx="17" cy="15.5" r="2.5" {...line} />
      <path d="M15.6 17.6L15 21.5l2-1.2 2 1.2-.6-3.9" {...line} />
    </svg>
  );
}

/** Refreshments: a steaming cup. */
export function Cup({ className = '', size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 10h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-5z" {...line} />
      <path d="M16.5 11.5h1.5a2.5 2.5 0 0 1 0 5h-1.8" {...line} />
      <path d="M8.5 3.5c-.8 1 .8 2 0 3M12.5 3.5c-.8 1 .8 2 0 3" {...line} />
    </svg>
  );
}
