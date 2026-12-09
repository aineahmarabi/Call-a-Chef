"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarDays } from "lucide-react";
import { cx } from "@/lib/cx";
import { addDays, monthStart } from "@/lib/dates";

export type Preset = "today" | "7d" | "30d" | "month" | "custom";
export type RangeState = { preset: Preset; from: string; to: string };

export const PRESETS: { v: Preset; label: string }[] = [
  { v: "today", label: "Today" },
  { v: "7d", label: "7D" },
  { v: "30d", label: "30D" },
  { v: "month", label: "This month" },
];

export function presetRange(p: Exclude<Preset, "custom">, today: string): RangeState {
  if (p === "today") return { preset: p, from: today, to: today };
  if (p === "7d") return { preset: p, from: addDays(today, -6), to: today };
  if (p === "30d") return { preset: p, from: addDays(today, -29), to: today };
  return { preset: p, from: monthStart(today), to: today };
}

const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const short = (s: string) => toDate(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function RangeControl({ value, today, onChange, compare, onCompare }: { value: RangeState; today: string; onChange: (r: RangeState) => void; compare: boolean; onCompare: (c: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>();
  const seg = "h-8 cursor-pointer rounded-md px-3 text-[0.8125rem] font-medium transition-colors max-md:h-10";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div role="group" aria-label="Date range" className="a-card flex items-center gap-0.5 p-0.5">
        {PRESETS.map((p) => (
          <button key={p.v} type="button" aria-pressed={value.preset === p.v} onClick={() => onChange(presetRange(p.v as Exclude<Preset, "custom">, today))} className={cx(seg, value.preset === p.v ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
            {p.label}
          </button>
        ))}
        <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (o) setDraft({ from: toDate(value.from), to: toDate(value.to) }); }}>
          <Popover.Trigger className={cx(seg, "inline-flex items-center gap-1.5", value.preset === "custom" ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
            <CalendarDays aria-hidden className="size-3.5" />
            {value.preset === "custom" ? `${short(value.from)} – ${short(value.to)}` : "Custom"}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="start" sideOffset={8} className="admin a-card z-[70] bg-card p-3 text-foreground">
              <DayPicker
                mode="range"
                selected={draft}
                onSelect={setDraft}
                defaultMonth={draft?.from}
                disabled={{ after: toDate(today) }}
                weekStartsOn={1}
              />
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="a-btn a-btn-tertiary" onClick={() => setOpen(false)}>Cancel</button>
                <button
                  type="button"
                  className="a-btn a-btn-primary"
                  disabled={!draft?.from}
                  onClick={() => {
                    if (!draft?.from) return;
                    onChange({ preset: "custom", from: toIso(draft.from), to: toIso(draft.to ?? draft.from) });
                    setOpen(false);
                  }}
                >
                  Apply
                </button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem]">
        <button
          type="button"
          role="switch"
          aria-checked={compare}
          onClick={() => onCompare(!compare)}
          className={cx("relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors", compare ? "bg-primary" : "bg-foreground/25")}
        >
          <span className={cx("absolute left-0.5 top-0.5 size-4 rounded-full bg-card transition-transform dark:bg-background", compare && "translate-x-4")} />
        </button>
        vs previous period
      </label>
    </div>
  );
}
