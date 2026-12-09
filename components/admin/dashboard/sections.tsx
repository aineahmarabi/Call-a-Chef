"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, CalendarClock, CheckCircle2, ChefHat, ChevronRight, Inbox, ShoppingBasket, Wallet, CalendarDays } from "lucide-react";
import { cx } from "@/lib/cx";
import { formatKES } from "@/lib/utils";
import { STATUS_LABEL, type BookingStatus } from "@/lib/constants";
import type { FunctionReturnType } from "convex/server";
import type { api } from "@/convex/_generated/api";
import { Avatar, CardTitle, Delta, EmptyState, STATUS_COLOR, Skeleton } from "../kit";
import { useCountUp } from "./use-count-up";

export type Home = FunctionReturnType<typeof api.dashboard.home>;

function Spark({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const w = 72;
  const h = 24;
  const pts = data.map((v, i) => `${(i / Math.max(data.length - 1, 1)) * w},${h - 2 - (v / max) * (h - 4)}`).join(" ");
  return (
    <svg aria-hidden width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="text-muted-foreground">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function Kpi({ label, value, fmt, delta, spark }: { label: string; value: number; fmt?: (n: number) => string; delta: number | null; spark: number[] }) {
  const n = useCountUp(value);
  return (
    <div className="flex min-w-0 flex-col gap-1 p-5">
      <p className="text-muted-foreground">{label}</p>
      <p className="tnum text-[1.375rem] font-semibold leading-tight">{fmt ? fmt(n) : n}</p>
      <div className="flex items-end justify-between gap-2">
        <Delta value={delta} />
        <Spark data={spark} />
      </div>
    </div>
  );
}

export function KpiRow({ kpis }: { kpis: Home["kpis"] | undefined }) {
  if (!kpis)
    return (
      <div className="a-card grid grid-cols-2 gap-4 p-5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  return (
    <section aria-label="Key numbers" className="a-card grid grid-cols-2 lg:grid-cols-4 [&>*]:border-border max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(even)]:border-l lg:[&>*:not(:first-child)]:border-l">
      <Kpi label="Bookings" value={kpis.bookings.value} delta={kpis.bookings.delta} spark={kpis.bookings.spark} />
      <Kpi label="Guests served" value={kpis.guests.value} delta={kpis.guests.delta} spark={kpis.guests.spark} />
      <Kpi label="Avg. labour per booking" value={kpis.avgLabour.value} fmt={formatKES} delta={kpis.avgLabour.delta} spark={kpis.avgLabour.spark} />
      <Kpi label="Repeat customers" value={kpis.repeat.value} delta={kpis.repeat.delta} spark={kpis.repeat.spark} />
    </section>
  );
}

export function TodaysService({ rows }: { rows: Home["todaysService"] | undefined }) {
  return (
    <section aria-label="Today's service">
      <h2 className="mb-2 text-sm font-semibold">Today&rsquo;s service</h2>
      {!rows ? (
        <Skeleton className="h-28 w-full" />
      ) : rows.length === 0 ? (
        <div className="a-card">
          <EmptyState icon={<CalendarClock strokeWidth={1.25} />} title="No service today." action={<Link href="/admin/bookings?filter=upcoming" className="a-btn a-btn-secondary">View upcoming →</Link>} />
        </div>
      ) : (
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {rows.map((r) => (
            <li key={r.id} className="w-[13.75rem] shrink-0 snap-start">
              <Link href={`/admin/bookings?b=${r.id}`} className="a-card flex h-full flex-col gap-2 p-4 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.8125rem] font-medium">{r.time}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_COLOR[r.status as BookingStatus] }} />
                    {STATUS_LABEL[r.status as BookingStatus]}
                  </span>
                </div>
                <p className="truncate font-semibold">{r.customerName}</p>
                <p className="truncate text-xs text-muted-foreground">{r.area} · {r.guests} guests</p>
                <div className="mt-auto flex items-center gap-2 pt-1">
                  {r.chefName ? (
                    <><Avatar name={r.chefName} /><span className="truncate">{r.chefName}</span></>
                  ) : (
                    <span className="a-btn a-btn-secondary h-7 px-2.5 text-xs max-md:h-8">Assign chef</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type Todo = Home["todo"];
export function TodoCard({ todo }: { todo: Todo | undefined }) {
  const rows: { icon: typeof Inbox; text: string; count: string | number; href: string; n: number }[] = todo
    ? [
        { icon: Inbox, n: todo.newRequests, count: todo.newRequests, text: todo.newRequests === 1 ? "new booking request to review" : "new booking requests to review", href: "/admin/bookings?status=new" },
        { icon: CalendarDays, n: todo.needMenuSoon, count: todo.needMenuSoon, text: "bookings this week still need a menu", href: "/admin/bookings?filter=needs-menu" },
        { icon: ChefHat, n: todo.noChef, count: todo.noChef, text: "upcoming bookings have no chef", href: "/admin/bookings?filter=no-chef" },
        { icon: ShoppingBasket, n: todo.shoppingNotSent, count: todo.shoppingNotSent, text: "bookings waiting for a quotation", href: "/admin/bookings?status=pending_confirmation" },
        { icon: Wallet, n: todo.labourOutstanding, count: formatKES(todo.labourOutstanding), text: "labour to collect", href: "/admin/bookings?filter=labour-owing" },
        { icon: AlertCircle, n: todo.ingredientsOutstanding, count: formatKES(todo.ingredientsOutstanding), text: "ingredient spend to be reimbursed", href: "/admin/bookings?filter=ingredients-owing" },
        { icon: Inbox, n: todo.unreadEnquiries, count: todo.unreadEnquiries, text: todo.unreadEnquiries === 1 ? "unread enquiry" : "unread enquiries", href: "/admin/enquiries" },
      ].filter((r) => r.n > 0)
    : [];
  return (
    <section className="a-card p-5 lg:col-span-8" aria-label="To do">
      <CardTitle>To do</CardTitle>
      {!todo ? (
        <div className="mt-3 space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-9" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={<CheckCircle2 strokeWidth={1.25} />} title="You're all caught up ✓" />
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {rows.map((r) => (
            <li key={r.text}>
              <Link href={r.href} className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-accent">
                <r.icon aria-hidden className="size-[1.125rem] shrink-0 text-muted-foreground" />
                <span className="flex-1">
                  <span className="tnum font-semibold">{r.count}</span> {r.text}
                </span>
                <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PopularCard({ popular }: { popular: Home["popular"] | undefined }) {
  const [tab, setTab] = useState<"dishes" | "cuisines">("dishes");
  const list = popular?.[tab] ?? [];
  const max = Math.max(...list.map((l) => l.count), 1);
  return (
    <section className="a-card p-5 lg:col-span-4" aria-label="Popular">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Popular</h2>
        <div role="tablist" aria-label="Popular by" className="flex gap-0.5 rounded-lg bg-muted p-0.5 text-xs">
          {(["dishes", "cuisines"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("cursor-pointer rounded-md px-2.5 py-1 font-medium capitalize", tab === t ? "bg-card shadow-sm" : "text-muted-foreground")}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {!popular ? (
        <div className="mt-4 space-y-4">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-7" />)}</div>
      ) : list.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">Nothing booked in this period.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((l, i) => (
            <li key={l.name}>
              <div className="mb-1 flex justify-between gap-2">
                <span className="truncate">{l.name}</span>
                <span className="tnum text-muted-foreground">{l.count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-foreground/10">
                <div className={cx("h-full rounded-full", i === 0 ? "bg-foreground" : "bg-foreground/30")} style={{ width: `${(l.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PipelineCard({ pipeline }: { pipeline: Home["pipeline"] | undefined }) {
  const total = pipeline?.reduce((t, p) => t + p.count, 0) ?? 0;
  return (
    <section className="a-card p-5" aria-label="Pipeline">
      <CardTitle>Pipeline</CardTitle>
      {!pipeline ? (
        <Skeleton className="mt-4 h-12" />
      ) : total === 0 ? (
        <p className="py-6 text-center text-muted-foreground">No open bookings.</p>
      ) : (
        <>
          <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full">
            {pipeline.filter((p) => p.count > 0).map((p) => (
              <Link key={p.status} href={`/admin/bookings?status=${p.status}`} aria-label={`${STATUS_LABEL[p.status]}: ${p.count}`} style={{ flexGrow: p.count, background: STATUS_COLOR[p.status] }} className="min-w-1.5 transition-opacity hover:opacity-80" />
            ))}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4">
            {pipeline.map((p) => (
              <li key={p.status}>
                <Link href={`/admin/bookings?status=${p.status}`} className="flex items-center gap-2 rounded-lg hover:underline">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} />
                  <span className="text-muted-foreground">{STATUS_LABEL[p.status]}</span>
                  <span className="tnum ml-auto font-semibold md:ml-1">{p.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
