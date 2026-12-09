import { query } from "./_generated/server";
import { v } from "convex/values";
import { bookingTotals, requireAdmin } from "./helpers";
import { STATUS_LABEL, type BookingStatus } from "../lib/constants";

function monthOf(ms: number): string {
  return new Date(ms + 3 * 3600 * 1000).toISOString().slice(0, 7);
}

export const dashboard = query({
  args: { today: v.string() },
  handler: async (ctx, { today }) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("bookings").collect();
    const month = today.slice(0, 7);
    const byStatus: Record<string, number> = {};
    for (const b of all) byStatus[b.status] = (byStatus[b.status] ?? 0) + 1;

    const enrich = async (list: typeof all) =>
      await Promise.all(
        list.map(async (b) => ({
          _id: b._id,
          ref: b.ref,
          status: b.status,
          eventDate: b.eventDate,
          eventTime: b.eventTime,
          guests: b.guests,
          customerName: (await ctx.db.get(b.customerId))?.name ?? "Unknown",
          chefName: b.chefId ? ((await ctx.db.get(b.chefId))?.name ?? null) : null,
        })),
      );

    const live = all.filter((b) => b.status !== "cancelled" && b.status !== "completed");
    const todays = await enrich(all.filter((b) => b.eventDate === today && b.status !== "cancelled"));
    const upcoming = await enrich(
      live.filter((b) => b.eventDate > today).sort((a, b) => a.eventDate.localeCompare(b.eventDate)).slice(0, 8),
    );
    const needsAction = await enrich(all.filter((b) => b.status === "new").sort((a, b) => b.createdAt - a.createdAt).slice(0, 8));

    const payments = await ctx.db.query("payments").withIndex("by_paidAt").collect();
    const labourThisMonth = payments
      .filter((p) => p.kind === "labour" && monthOf(p.paidAt) === month)
      .reduce((t, p) => t + p.amount, 0);

    let outstandingReimbursements = 0;
    let outstandingLabour = 0;
    for (const b of all.filter((x) => x.status !== "cancelled")) {
      const t = await bookingTotals(ctx, b._id);
      outstandingReimbursements += Math.max(0, t.ingredientsOutstanding);
      outstandingLabour += Math.max(0, t.labourOutstanding);
    }

    const dishCounts = new Map<string, number>();
    for (const d of await ctx.db.query("bookingDishes").collect()) {
      dishCounts.set(d.name, (dishCounts.get(d.name) ?? 0) + 1);
    }
    const topDishes = [...dishCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));

    return {
      byStatus: Object.entries(byStatus).map(([status, count]) => ({
        status,
        label: STATUS_LABEL[status as BookingStatus],
        count,
      })),
      todays,
      upcoming,
      needsAction,
      labourThisMonth,
      outstandingReimbursements,
      outstandingLabour,
      topDishes,
    };
  },
});

export const monthly = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const bookings = await ctx.db.query("bookings").collect();
    const payments = await ctx.db.query("payments").collect();
    const months = new Map<string, { month: string; bookings: number; labourRevenue: number; reimbursements: number }>();
    const row = (m: string) => {
      const r = months.get(m) ?? { month: m, bookings: 0, labourRevenue: 0, reimbursements: 0 };
      months.set(m, r);
      return r;
    };
    for (const b of bookings) row(b.eventDate.slice(0, 7)).bookings += 1;
    for (const p of payments) {
      const r = row(monthOf(p.paidAt));
      if (p.kind === "labour") r.labourRevenue += p.amount;
      else r.reimbursements += p.amount;
    }

    const dishCounts = new Map<string, number>();
    for (const d of await ctx.db.query("bookingDishes").collect()) dishCounts.set(d.name, (dishCounts.get(d.name) ?? 0) + 1);
    const cuisines = new Map<string, number>();
    for (const b of bookings) for (const c of b.cravings) cuisines.set(c, (cuisines.get(c) ?? 0) + 1);
    const days = new Map<string, number>();
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (const b of bookings.filter((x) => x.status !== "cancelled")) {
      const [y, m, d] = b.eventDate.split("-").map(Number);
      const dow = names[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
      days.set(dow, (days.get(dow) ?? 0) + 1);
    }
    const top = (m: Map<string, number>) =>
      [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count }));
    return {
      months: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)),
      topDishes: top(dishCounts),
      topCuisines: top(cuisines),
      busiestDays: top(days),
    };
  },
});

/** Global search: bookings (ref), customers & chefs (name/phone). */
export const search = query({
  args: { q: v.string() },
  handler: async (ctx, { q }) => {
    await requireAdmin(ctx);
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return { bookings: [], customers: [], chefs: [] };
    const [bookings, customers, chefs] = await Promise.all([
      ctx.db.query("bookings").collect(),
      ctx.db.query("customers").collect(),
      ctx.db.query("chefs").collect(),
    ]);
    const digits = needle.replace(/\D/g, "");
    const hit = (name: string, phone: string) =>
      name.toLowerCase().includes(needle) || (digits.length >= 3 && phone.replace(/\D/g, "").includes(digits.replace(/^0/, "")));
    return {
      bookings: bookings.filter((b) => b.ref.toLowerCase().includes(needle)).slice(0, 5).map((b) => ({ _id: b._id, ref: b.ref })),
      customers: customers.filter((c) => hit(c.name, c.phone)).slice(0, 5).map((c) => ({ _id: c._id, name: c.name, phone: c.phone })),
      chefs: chefs.filter((c) => hit(c.name, c.phone)).slice(0, 5).map((c) => ({ _id: c._id, name: c.name })),
    };
  },
});
