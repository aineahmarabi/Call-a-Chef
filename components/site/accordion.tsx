"use client";

import { useId, useState } from "react";
import { cx as cn } from "@/lib/cx";

export type AccordionItem = { q: string; a: string };

/** Hairline rows; the +/- rotates and the height animates (250ms). One open at a time. */
export function Accordion({ items }: { items: AccordionItem[] }) {
  const base = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="border-b border-line">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={it.q} className="border-t border-line">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                id={`${base}-h-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 py-4 text-left text-xl font-medium"
              >
                {it.q}
                <span aria-hidden className="relative size-4 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-ink" />
                  <span className={cn("absolute inset-y-0 left-1/2 w-px bg-ink transition-transform duration-[250ms]", isOpen && "rotate-90")} />
                </span>
              </button>
            </h3>
            <div id={`${base}-${i}`} role="region" aria-labelledby={`${base}-h-${i}`} className={cn("grid transition-[grid-template-rows] duration-[250ms] ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className="max-w-[62ch] pb-6 text-ink-2">{it.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
