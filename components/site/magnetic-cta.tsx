"use client";

import { useRef } from "react";

/** A pill link (any href, including tel:) that leans toward the cursor while it is near. Off for touch and reduced motion. */
export function MagneticCta({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const RANGE = 70;
  const PULL = 0.35;

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${dx * PULL}px, ${dy * PULL}px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  // The wrapper is larger than the button, so the pull starts before the cursor touches it.
  return (
    <span onPointerMove={move} onPointerLeave={reset} className="inline-grid place-items-center" style={{ padding: RANGE / 4 }}>
      <a ref={ref} href={href} className={`btn transition-transform duration-200 ease-out ${className}`}>
        {children}
      </a>
    </span>
  );
}
