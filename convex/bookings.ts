import { mutation, query, type MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import {
  paymentKindV,
  paymentMethodV,
  shoppingModeV,
  statusV,
} from "./schema";
import { actorName, bookingTotals, logActivity, rateLimit, rateLimitIp, refreshTotals, requireAdmin, requireIntakeSecret } from "./helpers";
import { bookingInputSchema } from "../lib/validators";
import { toE164 } from "../lib/phone";
import { RATE_LIMITS, limitFor } from "../lib/limits";
import { STATUS_LABEL, type BookingStatus } from "../lib/constants";

/* ------------------------------ helpers ------------------------------ */

async function getOrCreateSettings(ctx: MutationCtx): Promise<Doc<"settings">> {
  const existing = await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", "singleton"))
    .unique();
  if (existing) return existing;
  const id = await ctx.db.insert("settings", {
    key: "singleton",
    businessName: "Call a Chef",
    whatsappNumber: "",
    serviceArea: "Nairobi & environs",
    currency: "KES",
    pdfHeader: "Call a Chef — Your Cravings. Our Chefs. Your Home.",
    bookingCounter: 0,
  });
  const created = await ctx.db.get(id);
  if (!created) throw new Error("Could not create settings");
  return created;
}

async function nextRef(ctx: MutationCtx): Promise<string> {
  const settings = await getOrCreateSettings(ctx);
  const n = settings.bookingCounter + 1;
  await ctx.db.patch(settings._id, { bookingCounter: n });
  const now = new Date(Date.now() + 3 * 3600 * 1000); // Nairobi (UTC+3, no DST)
  const yy = String(now.getUTCFullYear()).slice(2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `CAC-${yy}${mm}-${String(n).padStart(4, "0")}`;
}

async function upsertCustomer(
  ctx: MutationCtx,
  input: { name: string; phone: string; whatsapp: boolean; email?: string; area?: string },
): Promise<Id<"customers">> {
  const existing = await ctx.db
    .query("customers")
    .withIndex("by_phone", (q) => q.eq("phone", input.phone))
    .first();
  if (existing) {
    await ctx.db.patch(existing._id, {
      email: existing.email ?? (input.email || undefined),
      area: existing.area ?? input.area,
    });
    return existing._id;
  }
  return await ctx.db.insert("customers", {
    name: input.name,
    phone: input.phone,
    whatsapp: input.whatsapp,
    email: input.email || undefined,
    area: input.area,
    createdAt: Date.now(),
  });
}

/** Max 5 requests / phone / hour and 300 / hour overall. */
const bookingArgs = {
  cravings: v.array(v.string()),
  cravingNotes: v.optional(v.string()),
  eventDate: v.string(),
  eventTime: v.string(),
  area: v.string(),
  addressNotes: v.optional(v.string()),
  guests: v.number(),
  occasion: v.optional(v.string()),
  dietary: v.optional(v.string()),
  shoppingMode: shoppingModeV,
  name: v.string(),
  phone: v.string(),
  whatsapp: v.boolean(),
  email: v.optional(v.string()),
  notes: v.optional(v.string()),
  website: v.optional(v.string()),
};

async function insertBooking(
  ctx: MutationCtx,
  args: unknown,
  source: "web" | "whatsapp" | "phone" | "admin",
  actor: string,
): Promise<{ ref: string; id: Id<"bookings"> }> {
  const parsed = bookingInputSchema.safeParse(args);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid booking");
  const d = parsed.data;
  const phone = toE164(d.phone);
  if (!phone) throw new Error("Invalid phone number");

  const customerId = await upsertCustomer(ctx, {
    name: d.name,
    phone,
    whatsapp: d.whatsapp,
    email: d.email || undefined,
    area: d.area,
  });
  const ref = await nextRef(ctx);
  const now = Date.now();
  const id = await ctx.db.insert("bookings", {
    ref,
    customerId,
    status: "new",
    eventDate: d.eventDate,
    eventTime: d.eventTime,
    area: d.area,
    addressNotes: d.addressNotes ?? "",
    guests: d.guests,
    occasion: d.occasion || undefined,
    dietary: d.dietary || undefined,
    cravings: d.cravings,
    cravingNotes: d.cravingNotes || undefined,
    shoppingMode: d.shoppingMode,
    source,
    customerNotes: d.notes || undefined,
    createdAt: now,
    updatedAt: now,
    labourDue: 0,
    labourPaid: 0,
    labourOutstanding: 0,
    ingredientsSpent: 0,
    ingredientsReimb: 0,
    ingredientsOutstanding: 0,
  });
  await ctx.db.insert("activity", {
    bookingId: id,
    type: "created",
    message: `Booking created (${source})`,
    actor,
    at: now,
  });
  return { ref, id };
}

/* ------------------------------ public ------------------------------ */

export const createPublic = mutation({
  args: { ...bookingArgs, ip: v.string(), secret: v.string() },
  handler: async (ctx, { ip, secret, ...args }) => {
    requireIntakeSecret(secret);
    // Honeypot: pretend success, store nothing.
    if (args.website && args.website.length > 0) return { ref: "CAC-0000-0000" };
    const phone = toE164(args.phone);
    if (!phone) throw new Error("Enter a valid Kenyan mobile number");
    await rateLimitIp(ctx, "booking", ip, limitFor(RATE_LIMITS.bookingPerIp));
    await rateLimit(ctx, `phone:${phone}`, limitFor(RATE_LIMITS.bookingPerPhone));
    await rateLimit(ctx, "global", limitFor(RATE_LIMITS.bookingGlobal));
    const { ref } = await insertBooking(ctx, args, "web", "customer");
    return { ref };
  },
});

/** Minimal, non-sensitive info for the confirmation page. */
export const publicByRef = query({
  args: { ref: v.string(), secret: v.string() },
  handler: async (ctx, { ref, secret }) => {
    requireIntakeSecret(secret);
    const b = await ctx.db.query("bookings").withIndex("by_ref", (q) => q.eq("ref", ref)).unique();
    if (!b) return null;
    const customer = await ctx.db.get(b.customerId);
    return {
      ref: b.ref,
      firstName: customer?.name.split(" ")[0] ?? "there",
      eventDate: b.eventDate,
      eventTime: b.eventTime,
      guests: b.guests,
      cravings: b.cravings,
      shoppingMode: b.shoppingMode,
    };
  },
});

/* ------------------------------ admin: read ------------------------------ */

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const bookings = await ctx.db.query("bookings").withIndex("by_eventDate").order("desc").take(500);
    return await Promise.all(
      bookings.map(async (b) => {
        const [customer, chef] = await Promise.all([ctx.db.get(b.customerId), b.chefId ? ctx.db.get(b.chefId) : null]);
        return {
          ...b,
          customerName: customer?.name ?? "Unknown",
          customerPhone: customer?.phone ?? "",
          chefName: chef?.name ?? null,
          labourDue: b.labourDue ?? 0,
          labourPaid: b.labourPaid ?? 0,
        };
      }),
    );
  },
});

export const get = query({
  args: { id: v.id("bookings") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const b = await ctx.db.get(id);
    if (!b) return null;
    const [customer, chef, dishes, shopping, labour, payments, expenses, activity, totals] = await Promise.all([
      ctx.db.get(b.customerId),
      b.chefId ? ctx.db.get(b.chefId) : null,
      ctx.db.query("bookingDishes").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      ctx.db.query("shoppingItems").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      ctx.db.query("labourLines").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      ctx.db.query("payments").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      ctx.db.query("expenses").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      ctx.db.query("activity").withIndex("by_booking", (q) => q.eq("bookingId", id)).collect(),
      bookingTotals(ctx, id),
    ]);
    const expensesWithUrls = await Promise.all(
      expenses.map(async (e) => ({
        ...e,
        receiptUrl: e.receiptStorageId ? await ctx.storage.getUrl(e.receiptStorageId) : null,
      })),
    );
    return {
      booking: b,
      customer,
      chef,
      dishes,
      shopping,
      labour,
      payments: payments.sort((a, c) => c.paidAt - a.paidAt),
      expenses: expensesWithUrls,
      activity: activity.sort((a, c) => c.at - a.at),
      totals,
    };
  },
});

/* ------------------------------ admin: write ------------------------------ */

export const createAdmin = mutation({
  args: {
    ...bookingArgs,
    source: v.union(v.literal("whatsapp"), v.literal("phone"), v.literal("admin")),
  },
  handler: async (ctx, { source, ...args }) => {
    const admin = await requireAdmin(ctx);
    const { id, ref } = await insertBooking(ctx, args, source, actorName(admin));
    return { id, ref };
  },
});

export const updateStatus = mutation({
  args: { id: v.id("bookings"), status: statusV },
  handler: async (ctx, { id, status }) => {
    const admin = await requireAdmin(ctx);
    const b = await ctx.db.get(id);
    if (!b) throw new Error("Booking not found");
    if (b.status === status) return;
    await ctx.db.patch(id, { status });
    await logActivity(
      ctx,
      id,
      "status",
      `Status: ${STATUS_LABEL[b.status as BookingStatus]} → ${STATUS_LABEL[status as BookingStatus]}`,
      actorName(admin),
    );
  },
});

export const updateDetails = mutation({
  args: {
    id: v.id("bookings"),
    eventDate: v.string(),
    eventTime: v.string(),
    area: v.string(),
    addressNotes: v.string(),
    guests: v.number(),
    occasion: v.optional(v.string()),
    shoppingMode: shoppingModeV,
  },
  handler: async (ctx, { id, ...rest }) => {
    const admin = await requireAdmin(ctx);
    if (rest.guests < 1) throw new Error("Guests must be at least 1");
    await ctx.db.patch(id, rest);
    await logActivity(ctx, id, "details", "Event details updated", actorName(admin));
  },
});

export const setInternalNotes = mutation({
  args: { id: v.id("bookings"), notes: v.string() },
  handler: async (ctx, { id, notes }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(id, { internalNotes: notes, updatedAt: Date.now() });
  },
});

/* menu */
export const addDish = mutation({
  args: { bookingId: v.id("bookings"), name: v.string(), servings: v.number(), notes: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const admin = await requireAdmin(ctx);
    if (!a.name.trim() || a.servings < 1) throw new Error("Dish name and servings are required");
    await ctx.db.insert("bookingDishes", { ...a, name: a.name.trim() });
    await logActivity(ctx, a.bookingId, "menu", `Added dish: ${a.name.trim()}`, actorName(admin));
  },
});
export const removeDish = mutation({
  args: { id: v.id("bookingDishes") },
  handler: async (ctx, { id }) => {
    const admin = await requireAdmin(ctx);
    const d = await ctx.db.get(id);
    if (!d) return;
    await ctx.db.delete(id);
    await logActivity(ctx, d.bookingId, "menu", `Removed dish: ${d.name}`, actorName(admin));
  },
});

/** Scale catalogue default ingredients to each dish's servings. */
export const generateShoppingFromDishes = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, { bookingId }) => {
    const admin = await requireAdmin(ctx);
    const [dishes, catalogue, existing] = await Promise.all([
      ctx.db.query("bookingDishes").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
      ctx.db.query("dishes").collect(),
      ctx.db.query("shoppingItems").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
    ]);
    const have = new Set(existing.map((s) => s.name.toLowerCase()));
    let added = 0;
    const merged = new Map<string, { name: string; qty: number; unit: string }>();
    for (const dish of dishes) {
      const match = catalogue.find((c) => c.name.toLowerCase() === dish.name.toLowerCase());
      if (!match) continue;
      for (const ing of match.defaultIngredients) {
        const key = `${ing.name.toLowerCase()}|${ing.unit}`;
        const prev = merged.get(key);
        const qty = ing.qtyPerServing * dish.servings;
        merged.set(key, { name: ing.name, unit: ing.unit, qty: (prev?.qty ?? 0) + qty });
      }
    }
    for (const item of merged.values()) {
      if (have.has(item.name.toLowerCase())) continue;
      await ctx.db.insert("shoppingItems", {
        bookingId,
        name: item.name,
        qty: Math.round(item.qty * 100) / 100,
        unit: item.unit,
        purchased: false,
      });
      added++;
    }
    await logActivity(ctx, bookingId, "shopping", `Generated ${added} shopping items from menu`, actorName(admin));
    return { added };
  },
});

/* shopping list */
export const addShoppingItem = mutation({
  args: {
    bookingId: v.id("bookings"),
    name: v.string(),
    qty: v.number(),
    unit: v.string(),
    estCost: v.optional(v.number()),
  },
  handler: async (ctx, a) => {
    await requireAdmin(ctx);
    if (!a.name.trim()) throw new Error("Item name required");
    await ctx.db.insert("shoppingItems", { ...a, name: a.name.trim(), purchased: false });
    await ctx.db.patch(a.bookingId, { updatedAt: Date.now() });
  },
});
export const updateShoppingItem = mutation({
  args: {
    id: v.id("shoppingItems"),
    estCost: v.optional(v.number()),
    actualCost: v.optional(v.number()),
    purchased: v.optional(v.boolean()),
  },
  handler: async (ctx, { id, ...patch }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(id, patch);
  },
});
export const removeShoppingItem = mutation({
  args: { id: v.id("shoppingItems") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    await ctx.db.delete(id);
  },
});

/* labour */
export const addLabourLine = mutation({
  args: { bookingId: v.id("bookings"), description: v.string(), qty: v.number(), unitPrice: v.number() },
  handler: async (ctx, a) => {
    const admin = await requireAdmin(ctx);
    if (!a.description.trim() || a.qty <= 0 || a.unitPrice < 0) throw new Error("Check the labour line");
    if (!Number.isInteger(a.unitPrice)) throw new Error("Use whole shillings");
    await ctx.db.insert("labourLines", { ...a, description: a.description.trim() });
    await refreshTotals(ctx, a.bookingId);
    await logActivity(ctx, a.bookingId, "labour", `Labour line: ${a.description.trim()}`, actorName(admin));
  },
});
export const removeLabourLine = mutation({
  args: { id: v.id("labourLines") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const line = await ctx.db.get(id);
    if (!line) return;
    await ctx.db.delete(id);
    await refreshTotals(ctx, line.bookingId);
  },
});

/* payments */
export const addPayment = mutation({
  args: {
    bookingId: v.id("bookings"),
    kind: paymentKindV,
    method: paymentMethodV,
    amount: v.number(),
    reference: v.optional(v.string()),
    paidAt: v.number(),
  },
  handler: async (ctx, a) => {
    const admin = await requireAdmin(ctx);
    if (!Number.isInteger(a.amount) || a.amount <= 0) throw new Error("Amount must be whole shillings > 0");
    await ctx.db.insert("payments", a);
    await refreshTotals(ctx, a.bookingId);
    await logActivity(
      ctx,
      a.bookingId,
      "payment",
      `Payment KES ${a.amount.toLocaleString("en-KE")} (${a.kind === "labour" ? "labour" : "ingredient reimbursement"})`,
      actorName(admin),
    );
  },
});
export const removePayment = mutation({
  args: { id: v.id("payments") },
  handler: async (ctx, { id }) => {
    const admin = await requireAdmin(ctx);
    const p = await ctx.db.get(id);
    if (!p) return;
    await ctx.db.delete(id);
    await refreshTotals(ctx, p.bookingId);
    await logActivity(ctx, p.bookingId, "payment", `Removed payment KES ${p.amount}`, actorName(admin));
  },
});

/* expenses + receipts */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
export const addExpense = mutation({
  args: {
    bookingId: v.id("bookings"),
    description: v.string(),
    amount: v.number(),
    receiptStorageId: v.optional(v.id("_storage")),
    spentAt: v.number(),
  },
  handler: async (ctx, a) => {
    const admin = await requireAdmin(ctx);
    if (!Number.isInteger(a.amount) || a.amount <= 0) throw new Error("Amount must be whole shillings > 0");
    await ctx.db.insert("expenses", a);
    await refreshTotals(ctx, a.bookingId);
    await logActivity(ctx, a.bookingId, "expense", `Ingredient expense KES ${a.amount}: ${a.description}`, actorName(admin));
  },
});
export const removeExpense = mutation({
  args: { id: v.id("expenses") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const e = await ctx.db.get(id);
    if (!e) return;
    if (e.receiptStorageId) await ctx.storage.delete(e.receiptStorageId);
    await ctx.db.delete(id);
    await refreshTotals(ctx, e.bookingId);
  },
});

/* chef assignment */
export const assignChef = mutation({
  args: { bookingId: v.id("bookings"), chefId: v.id("chefs"), force: v.optional(v.boolean()) },
  handler: async (ctx, { bookingId, chefId, force }) => {
    const admin = await requireAdmin(ctx);
    const b = await ctx.db.get(bookingId);
    const chef = await ctx.db.get(chefId);
    if (!b || !chef) throw new Error("Not found");
    const sameDay = await ctx.db
      .query("bookings")
      .withIndex("by_chef_date", (q) => q.eq("chefId", chefId).eq("eventDate", b.eventDate))
      .collect();
    const clash = sameDay.find((x) => x._id !== bookingId && x.status !== "cancelled" && x.status !== "completed");
    const blocked = await ctx.db
      .query("chefUnavailability")
      .withIndex("by_chef_date", (q) => q.eq("chefId", chefId).eq("date", b.eventDate))
      .first();
    const warnings: string[] = [];
    if (clash) warnings.push(`${chef.name} is already booked on this date (${clash.ref}).`);
    if (blocked) warnings.push(`${chef.name} is marked unavailable on this date${blocked.reason ? ` (${blocked.reason})` : ""}.`);
    if (warnings.length > 0 && !force) return { ok: false as const, warnings };
    await ctx.db.patch(bookingId, { chefId });
    await logActivity(ctx, bookingId, "chef", `Chef assigned: ${chef.name}`, actorName(admin));
    return { ok: true as const, warnings };
  },
});
export const unassignChef = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, { bookingId }) => {
    const admin = await requireAdmin(ctx);
    await ctx.db.patch(bookingId, { chefId: undefined });
    await logActivity(ctx, bookingId, "chef", "Chef unassigned", actorName(admin));
  },
});
