"use client";

import { useState, type CSSProperties } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarDays, X } from "lucide-react";
import { cn } from "@/lib/utils";

const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const label = (s: string) => toDate(s).toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

type Props = {
  /** Controlled value (YYYY-MM-DD, or ""). Leave undefined and use `defaultValue` for plain `<form>` posts. */
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  /** Renders a hidden input so FormData and native forms still receive the value. */
  name?: string;
  id?: string;
  /** Earliest / latest selectable day (YYYY-MM-DD). */
  min?: string;
  max?: string;
  placeholder?: string;
  tone?: "site" | "admin";
  clearable?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** A calendar popover in place of the browser's native date input. Value is always YYYY-MM-DD. */
export function DatePicker({ value, defaultValue = "", onChange, name, id, min, max, placeholder = "Pick a date", tone = "site", clearable, required, className, ...aria }: Props) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const v = value ?? inner;
  const set = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const admin = tone === "admin";
  const accent = { "--rdp-accent-color": admin ? "var(--primary)" : "var(--ink)", "--rdp-accent-background-color": admin ? "var(--accent)" : "var(--paper-2)" } as CSSProperties;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      {name && <input type="hidden" name={name} value={v} required={required} />}
      <div className={cn("relative", className)}>
        <Popover.Trigger
          id={id}
          type="button"
          {...aria}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 text-left",
            admin
              ? "min-h-10 rounded-lg border border-field-border bg-card px-3 text-sm text-foreground hover:border-foreground/60"
              : "field",
            !v && (admin ? "text-muted-foreground" : "text-ink-3"),
            clearable && v && "pr-9",
          )}
        >
          <span className="truncate">{v ? label(v) : placeholder}</span>
          <CalendarDays aria-hidden className="size-4 shrink-0 opacity-70" />
        </Popover.Trigger>
        {clearable && v && (
          <button type="button" aria-label="Clear date" onClick={() => set("")} className="absolute right-8 top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full opacity-70 hover:opacity-100">
            <X aria-hidden className="size-3.5" />
          </button>
        )}
      </div>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className={cn("z-[90] p-3 shadow-xl", admin ? "admin a-card bg-card text-foreground" : "site rounded-xl border border-line bg-card text-ink")}
        >
          <DayPicker
            mode="single"
            selected={v ? toDate(v) : undefined}
            defaultMonth={v ? toDate(v) : min ? toDate(min) : undefined}
            onSelect={(d) => {
              if (!d) return;
              set(toIso(d));
              setOpen(false);
            }}
            disabled={[...(min ? [{ before: toDate(min) }] : []), ...(max ? [{ after: toDate(max) }] : [])]}
            weekStartsOn={1}
            style={accent}
            autoFocus
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
