export function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className ?? "size-5"}>
      <path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-3.9A8 8 0 1 1 20 12Z" />
      <path d="M9.2 9.2c.3 2.3 2.500 4.500 5.400 5.400l1.100-1.100-1.700-.9-.8.7c-.9-.4-1.600-1.100-2-2l.7-.8-.9-1.700-1.800.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const base = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Inline icons: the marketing pages do not ship an icon library. */
export function CheckIcon({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function MenuIcon({ className, strokeWidth = 1.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function CloseIcon({ className, strokeWidth = 1.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
