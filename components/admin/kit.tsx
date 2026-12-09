"use client";

import type { ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Info } from "lucide-react";
import { cx } from "@/lib/cx";
import { STATUS_LABEL, type BookingStatus } from "@/lib/constants";

export const STATUS_COLOR: Record<BookingStatus, string> = {
  new: "var(--st-new)",
  pending_confirmation: "var(--st-menu)",
  quotation_sent: "var(--st-shopping)",
  confirmed: "var(--st-chef)",
  completed: "var(--st-completed)",
  cancelled: "var(--st-cancelled)",
};

/** Dot + label inside a neutral pill. Never a pastel fill. */
export function StatusPill({ status }: { status: BookingStatus }) {
  return (
    <span className="a-pill">
      <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_COLOR[status] }} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content sideOffset={6} className="admin z-[80] max-w-[16rem] rounded-lg bg-[#1a1a1a] px-3 py-2 text-xs leading-snug text-white shadow-lg dark:bg-white dark:text-[#1a1a1a]">
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

export function InfoTip({ label }: { label: string }) {
  return (
    <Tip label={label}>
      <button type="button" aria-label={label} className="inline-grid size-5 place-items-center rounded-full text-muted-foreground hover:text-foreground">
        <Info aria-hidden className="size-3.5" />
      </button>
    </Tip>
  );
}

export function CardTitle({ children, info, action }: { children: ReactNode; info?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-1 text-sm font-semibold">
        {children}
        {info && <InfoTip label={info} />}
      </h2>
      {action}
    </div>
  );
}

/** Text-only delta: green up, red down. Colour is never the only signal (arrow + sign). */
export function Delta({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return null;
  if (value === 0) return <span className="text-xs text-muted-foreground">No change</span>;
  const up = value > 0;
  return (
    <span className={cx("tnum text-xs font-medium", up ? "text-positive" : "text-negative")}>
      <span aria-hidden>{up ? "▲" : "▼"}</span> {Math.abs(value)}%<span className="sr-only">{up ? " increase" : " decrease"}</span>
    </span>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span aria-hidden className={cx("inline-grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[0.6875rem] font-semibold text-muted-foreground", className)}>
      {initials}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("a-skeleton", className)} />;
}

/** Empty state: a 48px line icon in muted grey, one sentence, one action. */
export function EmptyState({ icon, title, action }: { icon: ReactNode; title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <div aria-hidden className="text-muted-foreground [&>svg]:size-12">
        {icon}
      </div>
      <p className="text-sm text-muted-foreground">{title}</p>
      {action}
    </div>
  );
}

export function ErrorState({ onRetry, what = "this" }: { onRetry?: () => void; what?: string }) {
  return (
    <div role="alert" className="a-card flex flex-col items-center gap-3 p-10 text-center">
      <p className="text-sm">We couldn&rsquo;t load {what}.</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="a-btn a-btn-secondary">
          Try again
        </button>
      )}
    </div>
  );
}

/** Page header pattern: optional back link, title (20/600), badges, secondary actions then ONE primary. */
export function PageHeader({ title, back, badges, actions, primary }: { title: string; back?: { href: string; label: string }; badges?: ReactNode; actions?: ReactNode; primary?: ReactNode }) {
  return (
    <div className="mb-5">
      {back && (
        <a href={back.href} className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <span aria-hidden>←</span> {back.label}
        </a>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-xl font-semibold">{title}</h1>
          {badges}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {primary}
        </div>
      </div>
    </div>
  );
}
