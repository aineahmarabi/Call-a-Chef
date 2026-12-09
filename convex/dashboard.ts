import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { requireAdmin } from "./helpers";
import { addDays, dayCount, eachDay, nairobiBounds, nairobiDateOf, timeToMinutes } from "../lib/dates";

const MAX_DAYS = 366;
const OPEN = ["new", "menu_agreed", "shopping_list_sent", "chef_assigned"] as const;

function pct(cur: number, prev: number): number | null {
  if (prev === 0) return cur === 0 ? 0 : null;
  return Math.round(((cur - prev) / prev) * 100);
}

/** Labour revenue per day: labour payments in [from, to] by paidAt (indexed range). Ingredient reimbursements are never counted. */
async function labourSeries(ctx: QueryCtx, from: string, to: string) {
  const { start, end } = nairobiBounds(from, to);
  const rows = await ctx.db
    .query("payments")
    .withIndex("by_paidAt", (q) => q.gte("paidAt", start).lt("paidAt", end))
    .collect();
  const byDay = new Map<string, number>();
  for (const p of rows) {
    if (p.kind !== "labour") continue;
    const d = nairobiDateOf(p.paidAt);
    byDay.set(d, (byDay.get(d) ?? 0) + p.amount);
  }
  const series = eachDay(from, to).map((date) => ({ date, value: byDay.get(date) ?? 0 }));
  return { series, total: series.reduce((t, s) => t + s.value, 0) };
}

/** KPIs for bookings whose event falls in [from, to] (indexed range on eventDate). */
async function kpisFor(ctx: QueryCtx, from: string, to: string) {
  const rows = (
    await ctx.db
      .query("bookings")
      .withIndex("by_eventDate", (q) => q.gte("eventDate", from).lte("eventDate", to))
      .collect()
  ).filter((b) => b.status !== "cancelled");

  // Repeat customers: customers in this range who had an earlier booking (two cheap indexed lookups at most per customer).
  const customerIds = [...new Set(rows.map((b) => b.customerId))];
  const repeatIds = new Set<string>();
  for (const id of customerIds) {
    const two = await ctx.db.query("bookings").withIndex("by_customer", (q) => q.eq("customerId", id)).take(2);
    if (two.length >= 2) repeatIds.add(id);
  }

  const days = eachDay(from, to);
  const per = (pick: (b: Doc<"bookings">) => number) => {
    const m = new Map<string, number>();
    for (const b of rows) m.set(b.eventDate, (m.get(b.eventDate) ?? 0) + pick(b));
    return days.map((d) => m.get(d) ?? 0);
  };
  const priced = rows.filter((b) => (b.labourDue ?? 0) > 0);
  const guests = rows.filter((b) => b.status === "completed").reduce((t, b) => t + b.guests, 0);
  return {
    rows,
    bookings: rows.length,
    guests,
    avgLabour: priced.length ? Math.round(priced.reduce((t, b) => t + (b.labourDue ?? 0), 0) / priced.length) : 0,
    repeat: repeatIds.size,
    spark: {
      bookings: per(() => 1),
      guests: per((b) => (b.status === "completed" ? b.guests : 0)),
      avgLabour: per((b) => b.labourDue ?? 0),
      repeat: per((b) => (repeatIds.has(b.customerId) ? 1 : 0)),
    },
  };
}

export const home = query({
  args: { from: v.string(), to: v.string(), today: v.string(), compare: v.boolean() },
  handler: async (ctx, { from, to, today, compare }) => {
    await requireAdmin(ctx);
    const n = Math.min(Math.max(dayCount(from, to), 1), MAX_DAYS);
    const prevTo = addDays(from, -1);
    const prevFrom = addDays(prevTo, -(n - 1));

    // Revenue + KPIs, current and previous period.
    const [rev, prevRev, cur, prev] = await Promise.all([
      labourSeries(ctx, from, to),
      compare ? labourSeries(ctx, prevFrom, prevTo) : null,
      kpisFor(ctx, from, to),
      compare ? kpisFor(ctx, prevFrom, prevTo) : null,
    ]);

    // Today's service: indexed equality on eventDate.
    const todayRows = (await ctx.db.query("bookings").withIndex("by_eventDate", (q) => q.eq("eventDate", today)).collect())
      .filter((b) => b.status !== "cancelled")
      .sort((a, b) => timeToMinutes(a.eventTime) - timeToMinutes(b.eventTime));
    const todaysService = await Promise.all(
      todayRows.map(async (b) => {
        const [customer, chef] = await Promise.all([ctx.db.get(b.customerId), b.chefId ? ctx.db.get(b.chefId) : null]);
        return { id: b._id, ref: b.ref, time: b.eventTime, customerName: customer?.name ?? "Unknown", area: b.area, guests: b.guests, chefName: chef?.name ?? null, status: b.status };
      }),
    );

    // To do + pipeline: indexed by status / outstanding totals.
    const byStatus = Object.fromEntries(
      await Promise.all(OPEN.map(async (s) => [s, (await ctx.db.query("bookings").withIndex("by_status", (q) => q.eq("status", s)).take(500)) as Doc<"bookings">[]] as const)),
    ) as Record<(typeof OPEN)[number], Doc<"bookings">[]>;
    const weekEnd = addDays(today, 6);
    const needMenuSoon = byStatus.new.filter((b) => b.eventDate >= today && b.eventDate <= weekEnd).length;
    const noChef = OPEN.filter((s) => s !== "chef_assigned")
      .flatMap((s) => byStatus[s])
      .filter((b) => b.eventDate >= today && !b.chefId).length;
    const [labourOwing, ingredientsOwing, unread] = await Promise.all([
      ctx.db.query("bookings").withIndex("by_labourOutstanding", (q) => q.gt("labourOutstanding", 0)).collect(),
      ctx.db.query("bookings").withIndex("by_ingredientsOutstanding", (q) => q.gt("ingredientsOutstanding", 0)).collect(),
      ctx.db.query("enquiries").withIndex("by_status", (q) => q.eq("status", "unread")).take(200),
    ]);
    const labourOutstanding = labourOwing.filter((b) => b.status !== "cancelled").reduce((t, b) => t + (b.labourOutstanding ?? 0), 0);
    const ingredientsOutstanding = ingredientsOwing.filter((b) => b.status !== "cancelled").reduce((t, b) => t + (b.ingredientsOutstanding ?? 0), 0);
    const weekBookings = [...OPEN.flatMap((s) => byStatus[s]), ...todayRows.filter((b) => b.status === "completed")].filter((b) => b.eventDate >= today && b.eventDate <= weekEnd);

    // Popular: dishes (menu rows) and cuisines (craving tags) for bookings in range. Bounded by the range's bookings.
    const dishCounts = new Map<string, number>();
    const cuisineCounts = new Map<string, number>();
    for (const b of cur.rows.slice(0, 300)) {
      for (const c of b.cravings) cuisineCounts.set(c, (cuisineCounts.get(c) ?? 0) + 1);
      const dishes = await ctx.db.query("bookingDishes").withIndex("by_booking", (q) => q.eq("bookingId", b._id)).collect();
      for (const d of dishes) dishCounts.set(d.name, (dishCounts.get(d.name) ?? 0) + 1);
    }
    const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));

    return {
      range: { from, to, days: n },
      revenue: { total: rev.total, delta: prevRev ? pct(rev.total, prevRev.total) : null, series: rev.series, prevSeries: prevRev?.series ?? null },
      kpis: {
        bookings: { value: cur.bookings, delta: prev ? pct(cur.bookings, prev.bookings) : null, spark: cur.spark.bookings },
        guests: { value: cur.guests, delta: prev ? pct(cur.guests, prev.guests) : null, spark: cur.spark.guests },
        avgLabour: { value: cur.avgLabour, delta: prev ? pct(cur.avgLabour, prev.avgLabour) : null, spark: cur.spark.avgLabour },
        repeat: { value: cur.repeat, delta: prev ? pct(cur.repeat, prev.repeat) : null, spark: cur.spark.repeat },
      },
      todaysService,
      todo: {
        newRequests: byStatus.new.length,
        needMenuSoon,
        noChef,
        shoppingNotSent: byStatus.menu_agreed.length,
        labourOutstanding,
        ingredientsOutstanding,
        unreadEnquiries: unread.length,
      },
      brief: { week: weekBookings.length, needMenuSoon, noChef, labourOutstanding },
      pipeline: OPEN.map((s) => ({ status: s, count: byStatus[s].length })),
      popular: { dishes: top(dishCounts), cuisines: top(cuisineCounts) },
    };
  },
});
