"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, type BookingStatus } from "@/lib/constants";
import { STATUS_COLOR } from "./kit";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("a-card p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && <h2 className="text-[0.9375rem] font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, dashed }: { label: string; value: string; sub?: string; dashed?: boolean }) {
  return (
    <div className={cn("a-card p-4", dashed && "opacity-70")}>
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-1 text-[1.375rem] font-semibold tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status as BookingStatus;
  return (
    <span className="a-pill">
      <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_COLOR[s] ?? "var(--st-cancelled)" }} />
      {STATUS_LABEL[s] ?? status}
    </span>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 p-4">
      <div className="a-skeleton h-8 w-56" />
      <div className="a-skeleton h-40 w-full" />
      <div className="a-skeleton h-24 w-full" />
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="a-card p-10 text-center">
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Convert a Convex error into a human message for toasts. */
export function errMsg(e: unknown): string {
  if (!(e instanceof Error)) return "Something went wrong";
  const m = /Uncaught Error: (.*?)(?:\n|$)/.exec(e.message);
  return m?.[1] ?? e.message.split("\n")[0] ?? "Something went wrong";
}

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="a-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
