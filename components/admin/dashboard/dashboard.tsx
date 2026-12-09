"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatKES, todayNairobi } from "@/lib/utils";
import { RangeControl, presetRange, type RangeState } from "./range";
import { RevenueCard } from "./revenue";
import { KpiRow, PipelineCard, PopularCard, TodaysService, TodoCard, type Home } from "./sections";
import { Skeleton } from "../kit";

function Brief({ brief }: { brief: Home["brief"] | undefined }) {
  if (!brief) return <Skeleton className="h-5 w-full max-w-xl" />;
  const a = "font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground";
  const clauses: React.ReactNode[] = [];
  if (brief.needMenuSoon > 0)
    clauses.push(<Link key="m" href="/admin/bookings?filter=needs-menu" className={a}>{brief.needMenuSoon} still need{brief.needMenuSoon === 1 ? "s" : ""} a menu</Link>);
  if (brief.noChef > 0)
    clauses.push(<Link key="c" href="/admin/bookings?filter=no-chef" className={a}>{brief.noChef} {brief.noChef === 1 ? "has" : "have"} no chef</Link>);
  const money =
    brief.labourOutstanding > 0 ? (
      <>
        <Link href="/admin/bookings?filter=labour-owing" className={a}>{formatKES(brief.labourOutstanding)}</Link> in labour to collect
      </>
    ) : null;
  if (brief.week === 0 && clauses.length === 0 && !money) return <p>All caught up. The kitchen is calm.</p>;
  const parts = [...clauses, ...(money ? [money] : [])];
  return (
    <p className="max-w-3xl text-[0.9375rem] leading-relaxed">
      This week:{" "}
      <Link href="/admin/bookings?filter=this-week" className={a}>{brief.week} {brief.week === 1 ? "booking" : "bookings"}</Link>
      {parts.map((p, i) => (
        <span key={i}>{i === parts.length - 1 ? ", and " : ", "}{p}</span>
      ))}
      .
    </p>
  );
}

export function Dashboard({ firstName }: { firstName: string }) {
  const [today] = useState(todayNairobi);
  const [range, setRange] = useState<RangeState>(() => presetRange("30d", today));
  const [compare, setCompare] = useState(true);
  const live = useQuery(api.dashboard.home, { from: range.from, to: range.to, today, compare });
  // Keep showing the previous result while a new range loads, so cards do not flash back to skeletons.
  const [held, setHeld] = useState<Home | undefined>();
  if (live && live !== held) setHeld(live);
  const data = live ?? held;

  const { greeting, dateLine } = useMemo(() => {
    const h = Number(new Date().toLocaleString("en-GB", { timeZone: "Africa/Nairobi", hour: "2-digit", hour12: false }));
    return {
      greeting: h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening",
      dateLine: new Date().toLocaleDateString("en-GB", { timeZone: "Africa/Nairobi", weekday: "long", day: "numeric", month: "long" }),
    };
  }, []);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">{greeting}, {firstName}</h1>
        <p className="text-muted-foreground">{dateLine}</p>
        <Brief brief={data?.brief} />
      </div>
      <RangeControl value={range} today={today} onChange={setRange} compare={compare} onCompare={setCompare} />
      <RevenueCard revenue={data?.revenue} />
      <KpiRow kpis={data?.kpis} />
      <TodaysService rows={data?.todaysService} />
      <div className="grid gap-5 lg:grid-cols-12">
        <TodoCard todo={data?.todo} />
        <PopularCard popular={data?.popular} />
      </div>
      <PipelineCard pipeline={data?.pipeline} />
    </div>
  );
}
