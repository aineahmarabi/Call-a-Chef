"use client";

import { useState } from "react";
import { cx as cn } from "@/lib/cx";
import { WeShopArt, YouShopArt } from "../shop-art";
import { CheckIcon } from "../icons";

const MODES = [
  {
    id: "we",
    label: "Let us shop for you",
    title: "Let us shop for you.",
    points: ["We prepare the shopping list", "We source and purchase all the required ingredients on your behalf", "No hidden food mark-ups"],
  },
  {
    id: "you",
    label: "Shop for yourself",
    title: "Shop for yourself.",
    points: ["We provide a comprehensive list of ingredients and quantities", "You purchase them yourself", "Our chef arrives and cooks"],
  },
] as const;

/** S6 body: a two-option segmented control (the indicator slides) and a crossfading panel. */
export function IngredientsPanel() {
  const [mode, setMode] = useState<"we" | "you">("we");
  const i = mode === "we" ? 0 : 1;

  return (
    <div className="mt-12">
      <div role="tablist" aria-label="Who does the shopping" className="relative inline-grid h-12 grid-cols-2 rounded-full border border-line bg-card p-1">
        <span aria-hidden className={cn("absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-ink transition-transform duration-300 ease-out", i === 1 && "translate-x-full")} />
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            id={`ing-tab-${m.id}`}
            aria-selected={mode === m.id}
            aria-controls={`ing-panel-${m.id}`}
            onClick={() => setMode(m.id)}
            className={cn("relative z-10 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-300 sm:px-7 sm:text-[1.0625rem]", mode === m.id ? "text-paper" : "text-ink-2 hover:text-ink")}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-12 grid items-center gap-12 lg:grid-cols-2">
        <div className="grid">
          {MODES.map((m) => (
            <div
              key={m.id}
              role="tabpanel"
              id={`ing-panel-${m.id}`}
              aria-labelledby={`ing-tab-${m.id}`}
              hidden={mode !== m.id}
              className="col-start-1 row-start-1 animate-[rise_300ms_ease-out_both] motion-reduce:animate-none"
            >
              <h3 className="font-semibold text-[2rem] leading-tight tracking-[-0.01em] md:text-[2.5rem]">{m.title}</h3>
              <ul className="mt-6 space-y-3">
                {m.points.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckIcon className="mt-1 size-4 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="grid">
          {MODES.map((m) => (
            <div key={m.id} hidden={mode !== m.id} className="col-start-1 row-start-1 animate-[rise_300ms_ease-out_both] motion-reduce:animate-none">
              <div className="rounded-xl bg-card p-6 md:p-8">{m.id === "we" ? <WeShopArt /> : <YouShopArt />}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-10 text-[1.0625rem] text-ink-2">Either way, you know exactly what goes into your food and what you are spending.</p>
    </div>
  );
}
