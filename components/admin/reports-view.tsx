"use client";

import { useQuery } from "convex/react";
import { Download } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { formatKES } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Empty, Loading, PageHeader } from "./common";

function csv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Bars({ rows }: { rows: { name: string; count: number }[] }) {
  if (rows.length === 0) return <p className="text-sm text-admin-muted">No data yet.</p>;
  const max = Math.max(...rows.map((r) => r.count));
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.name} className="text-sm">
          <div className="flex justify-between"><span>{r.name}</span><span className="tabular-nums text-admin-muted">{r.count}</span></div>
          <div className="mt-1 h-1.5 rounded-full bg-admin-border" role="presentation"><div className="h-1.5 rounded-full bg-admin-accent" style={{ width: `${(r.count / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function ReportsView() {
  const r = useQuery(api.reports.monthly);
  if (r === undefined) return <Loading />;
  return (
    <>
      <PageHeader
        title="Reports"
        description="Labour is revenue. Ingredient reimbursements are pass-through and never counted as revenue."
        actions={
          <Button variant="adminOutline" onClick={() => download("monthly-report.csv", csv([["Month", "Bookings", "Labour revenue (KES)", "Ingredient reimbursements (KES, pass-through)"], ...r.months.map((m) => [m.month, m.bookings, m.labourRevenue, m.reimbursements])]))}>
            <Download aria-hidden className="h-4 w-4" /> Export CSV
          </Button>
        }
      />
      {r.months.length === 0 ? <Empty title="No data yet" /> : (
        <div className="overflow-x-auto rounded-2xl border border-admin-border bg-admin-surface">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-admin-border text-xs text-admin-muted"><tr><th scope="col" className="px-4 py-3 font-medium">Month</th><th scope="col" className="px-4 py-3 font-medium">Bookings</th><th scope="col" className="px-4 py-3 font-medium">Labour revenue</th><th scope="col" className="px-4 py-3 font-medium">Ingredient reimbursements (pass-through)</th></tr></thead>
            <tbody className="divide-y divide-admin-border">
              {r.months.map((m) => (
                <tr key={m.month}><td className="px-4 py-3 tabular-nums">{m.month}</td><td className="px-4 py-3 tabular-nums">{m.bookings}</td><td className="px-4 py-3 font-semibold tabular-nums">{formatKES(m.labourRevenue)}</td><td className="px-4 py-3 tabular-nums text-admin-muted">{formatKES(m.reimbursements)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card title="Top dishes" action={<Button variant="adminGhost" size="sm" onClick={() => download("top-dishes.csv", csv([["Dish", "Count"], ...r.topDishes.map((d) => [d.name, d.count])]))}>CSV</Button>}><Bars rows={r.topDishes} /></Card>
        <Card title="Top cuisines / cravings" action={<Button variant="adminGhost" size="sm" onClick={() => download("top-cuisines.csv", csv([["Craving", "Count"], ...r.topCuisines.map((d) => [d.name, d.count])]))}>CSV</Button>}><Bars rows={r.topCuisines} /></Card>
        <Card title="Busiest days" action={<Button variant="adminGhost" size="sm" onClick={() => download("busiest-days.csv", csv([["Day", "Bookings"], ...r.busiestDays.map((d) => [d.name, d.count])]))}>CSV</Button>}><Bars rows={r.busiestDays} /></Card>
      </div>
    </>
  );
}
