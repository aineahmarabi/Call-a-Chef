"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, type TooltipContentProps } from "recharts";
import { formatKES } from "@/lib/utils";
import { CardTitle, Delta, Skeleton } from "../kit";
import { useCountUp } from "./use-count-up";

type Point = { date: string; value: number };
type Row = { i: number; date: string; value: number; prev?: number; prevDate?: string };

const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function ChartTip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload as Row;
  return (
    <div className="admin a-card bg-card px-3 py-2 text-xs text-foreground shadow-lg">
      <p className="font-medium">{fmtDay(r.date)}</p>
      <p className="tnum">{formatKES(r.value)}</p>
      {r.prev !== undefined && r.prevDate && (
        <p className="tnum text-muted-foreground">{fmtDay(r.prevDate)}: {formatKES(r.prev)}</p>
      )}
    </div>
  );
}

export function RevenueCard({ revenue }: { revenue: { total: number; delta: number | null; series: Point[]; prevSeries: Point[] | null } | undefined }) {
  const total = useCountUp(revenue?.total ?? 0);
  const rows: Row[] | undefined = revenue?.series.map((s, i) => ({ i, ...s, prev: revenue.prevSeries?.[i]?.value, prevDate: revenue.prevSeries?.[i]?.date }));
  return (
    <section className="a-card p-5" aria-label="Labour revenue">
      <CardTitle info="Labour fees only, counted when paid. Money handed over for ingredients is never counted as revenue.">Labour revenue</CardTitle>
      {!revenue || !rows ? (
        <div className="mt-3 space-y-4">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-60 w-full" />
        </div>
      ) : (
        <>
          <p className="mt-2 flex items-baseline gap-3">
            <span className="tnum text-[2rem] font-semibold leading-none tracking-tight">{formatKES(total)}</span>
            <Delta value={revenue.delta} />
          </p>
          <div className="mt-4 h-60" role="img" aria-label={`Labour revenue by day, ${formatKES(revenue.total)} in total`}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="i" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" minTickGap={48} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(i: number) => fmtDay(rows[i]?.date ?? "")} />
                <Tooltip content={ChartTip} cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1, strokeDasharray: "3 3" }} isAnimationActive={false} />
                {revenue.prevSeries && <Area type="monotone" dataKey="prev" stroke="var(--chart-2)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" dot={false} activeDot={false} isAnimationActive={false} />}
                <Area type="monotone" dataKey="value" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.08} dot={false} activeDot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
