"use client";

import { Children, forwardRef, isValidElement, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactElement, type ReactNode, type SelectHTMLAttributes } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Opt = { value: string; label: ReactNode; disabled?: boolean };

function parse(children: ReactNode): Opt[] {
  const out: Opt[] = [];
  Children.toArray(children).forEach((c) => {
    if (!isValidElement(c) || c.type !== "option") return;
    const p = (c as ReactElement<{ value?: string; children?: ReactNode; disabled?: boolean }>).props;
    const label = p.children;
    out.push({ value: p.value ?? (typeof label === "string" ? label : String(label ?? "")), label, disabled: p.disabled });
  });
  return out;
}

const trigger =
  "flex w-full items-center justify-between gap-2 rounded-lg bg-card px-3 text-left text-sm text-foreground border border-field-border outline-none hover:border-foreground/60";

/**
 * Custom dropdown with the native <select> API. A hidden real <select> still holds the value, so `name`,
 * `value`/`onChange`, `defaultValue`, forms and react-hook-form's `register()` all keep working unchanged.
 */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { tone?: "site" | "admin" }>(function Select(
  { className, tone = "site", children, id, value, defaultValue, onChange, disabled, "aria-label": ariaLabel, ...rest },
  ref,
) {
  const native = useRef<HTMLSelectElement>(null);
  useImperativeHandle(ref, () => native.current as HTMLSelectElement);
  const opts = parse(children);
  const [current, setCurrent] = useState<string>(String(value ?? defaultValue ?? opts[0]?.value ?? ""));
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  // Controlled: follow the prop. Uncontrolled / react-hook-form: pick up the value the form wrote to the real <select>.
  useEffect(() => {
    const v = value !== undefined ? String(value) : native.current?.value;
    if (v !== undefined) setCurrent(v);
  }, [value]);

  const choose = useCallback((v: string) => {
    const el = native.current;
    if (!el) return;
    el.value = v;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    setCurrent(v);
    setOpen(false);
  }, []);

  function move(e: React.KeyboardEvent) {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[Math.min(i + 1, items.length - 1)]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); items[Math.max(i - 1, 0)]?.focus(); }
    if (e.key === "Home") { e.preventDefault(); items[0]?.focus(); }
    if (e.key === "End") { e.preventDefault(); items[items.length - 1]?.focus(); }
  }

  const selected = opts.find((o) => o.value === current);
  const admin = tone === "admin";
  return (
    <>
      <select ref={native} tabIndex={-1} aria-hidden defaultValue={value === undefined ? defaultValue : undefined} value={value} onChange={onChange ?? (() => {})} disabled={disabled} className="sr-only" {...rest}>
        {children}
      </select>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          disabled={disabled}
          className={cn(trigger, admin ? "min-h-10" : "min-h-11 text-base", "cursor-pointer disabled:cursor-not-allowed disabled:opacity-50", className)}
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>{selected?.label ?? "Select…"}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={4}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              (list.current?.querySelector('[aria-selected="true"]') as HTMLElement | null ?? list.current?.querySelector<HTMLElement>('[role="option"]'))?.focus();
            }}
            className="admin a-card z-[90] max-h-72 w-[var(--radix-popover-trigger-width)] min-w-40 overflow-y-auto bg-card p-1 text-foreground"
          >
            <div ref={list} role="listbox" aria-label={ariaLabel} onKeyDown={move}>
              {opts.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={o.value === current}
                  aria-disabled={o.disabled || undefined}
                  disabled={o.disabled}
                  onClick={() => choose(o.value)}
                  className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[0.8125rem] outline-none hover:bg-accent focus-visible:bg-accent disabled:opacity-40"
                >
                  <span>{o.label}</span>
                  {o.value === current && <Check aria-hidden className="size-4" />}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
});
