
/**
 * The service bell: you ring it to "call" someone. One 1.75px line,
 * rounded caps. The button on top is the only saffron in the mark.
 * Placeholder branding, easy to swap: [CLIENT TO CONFIRM].
 */
export function BellMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className={className ?? "size-6"}>
      <path d="M5 17a7 7 0 0 1 14 0H5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M3 20.5h18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 8.6V10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="12" cy="6.9" r="1.6" fill={mono ? "currentColor" : "var(--saffron)"} />
    </svg>
  );
}

/** Mark + "Call a Chef" in Instrument Serif. `mono` follows currentColor (footer, print). */
export function Logo({ className, mono = false, markOnly = false }: { className?: string; mono?: boolean; markOnly?: boolean }) {
  if (markOnly) return <BellMark mono={mono} className={className} />;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <BellMark mono={mono} className="size-7" />
      <span className="font-semibold text-[1.375rem] leading-none sm:text-[1.625rem] tracking-[-0.01em]">Call a Chef</span>
    </span>
  );
}

/** Admin lockup: the bell mark and the name in Geist 600 (no serif in the admin). */
export function AdminWordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-semibold ${className ?? ""}`}>
      <BellMark className="size-5" />
      Call a Chef
    </span>
  );
}
