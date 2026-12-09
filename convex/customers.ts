import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { bookingTotals, requireAdmin } from "./helpers";
import { toE164 } from "../lib/phone";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const customers = await ctx.db.query("customers").order("desc").take(500);
    return await Promise.all(
      customers.map(async (c) => {
        const bookings = await ctx.db.query("bookings").withIndex("by_customer", (q) => q.eq("customerId", c._id)).collect();
        let labour = 0;
        for (const b of bookings.filter((x) => x.status !== "cancelled")) {
          labour += (await bookingTotals(ctx, b._id)).labourPaid;
        }
        return { ...c, bookingCount: bookings.length, lifetimeLabour: labour };
      }),
    );
  },
});

export const get = query({
  args: { id: v.id("customers") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const customer = await ctx.db.get(id);
    if (!customer) return null;
    const bookings = await ctx.db.query("bookings").withIndex("by_customer", (q) => q.eq("customerId", id)).collect();
    const rows = await Promise.all(
      bookings.map(async (b) => ({ ...b, totals: await bookingTotals(ctx, b._id) })),
    );
    const lifetimeLabour = rows.filter((b) => b.status !== "cancelled").reduce((t, b) => t + b.totals.labourPaid, 0);
    return { customer, bookings: rows.sort((a, b) => b.eventDate.localeCompare(a.eventDate)), lifetimeLabour };
  },
});

export const update = mutation({
  args: {
    id: v.id("customers"),
    name: v.string(),
    phone: v.string(),
    whatsapp: v.boolean(),
    email: v.optional(v.string()),
    area: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { id, phone, ...rest }) => {
    await requireAdmin(ctx);
    const e164 = toE164(phone);
    if (!e164) throw new Error("Invalid phone number");
    await ctx.db.patch(id, { ...rest, phone: e164 });
  },
});
