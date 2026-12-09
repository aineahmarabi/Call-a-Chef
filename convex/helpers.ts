import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

/** Every admin query/mutation calls this first. Throws unless signed in (with the passcode) as the admin. */
export async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not signed in");
  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") throw new Error("Not authorised");
  return user;
}

export function actorName(user: Doc<"users">): string {
  return user.name ?? user.email ?? "admin";
}

export async function logActivity(
  ctx: MutationCtx,
  bookingId: Id<"bookings">,
  type: string,
  message: string,
  actor: string,
): Promise<void> {
  await ctx.db.insert("activity", { bookingId, type, message, actor, at: Date.now() });
  await ctx.db.patch(bookingId, { updatedAt: Date.now() });
}

export async function bookingTotals(ctx: QueryCtx, bookingId: Id<"bookings">) {
  const [labour, payments, expenses, shopping] = await Promise.all([
    ctx.db.query("labourLines").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
    ctx.db.query("payments").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
    ctx.db.query("expenses").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
    ctx.db.query("shoppingItems").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect(),
  ]);
  const labourDue = labour.reduce((t, l) => t + l.qty * l.unitPrice, 0);
  const labourPaid = payments.filter((p) => p.kind === "labour").reduce((t, p) => t + p.amount, 0);
  const ingredientsSpent = expenses.reduce((t, e) => t + e.amount, 0);
  const ingredientsReimbursed = payments
    .filter((p) => p.kind === "ingredient_reimbursement")
    .reduce((t, p) => t + p.amount, 0);
  const shoppingEst = shopping.reduce((t, s) => t + (s.estCost ?? 0), 0);
  const shoppingActual = shopping.reduce((t, s) => t + (s.actualCost ?? 0), 0);
  return {
    labourDue,
    labourPaid,
    labourOutstanding: labourDue - labourPaid,
    ingredientsSpent,
    ingredientsReimbursed,
    ingredientsOutstanding: ingredientsSpent - ingredientsReimbursed,
    shoppingEst,
    shoppingActual,
  };
}

/** Recompute a booking's denormalised money totals. Call after any labour line, payment or expense change. */
export async function refreshTotals(ctx: MutationCtx, bookingId: Id<"bookings">): Promise<void> {
  const t = await bookingTotals(ctx, bookingId);
  await ctx.db.patch(bookingId, {
    labourDue: t.labourDue,
    labourPaid: t.labourPaid,
    labourOutstanding: t.labourOutstanding,
    ingredientsSpent: t.ingredientsSpent,
    ingredientsReimb: t.ingredientsReimbursed,
    ingredientsOutstanding: t.ingredientsOutstanding,
  });
}

/** Public mutations call this: at most `max` calls per key per hour. */
export async function rateLimit(ctx: MutationCtx, key: string, max: number): Promise<void> {
  const now = Date.now();
  const hour = 3600 * 1000;
  const row = await ctx.db
    .query("rateLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  if (!row || now - row.windowStart > hour) {
    if (row) await ctx.db.patch(row._id, { count: 1, windowStart: now });
    else await ctx.db.insert("rateLimits", { key, count: 1, windowStart: now });
    return;
  }
  if (row.count >= max) throw new Error("Too many requests. Please try again later, or contact us.");
  await ctx.db.patch(row._id, { count: row.count + 1 });
}

/**
 * Public intake (booking + enquiry) is only reachable through our own Next.js route handlers,
 * which see the caller's IP. Those handlers present INTAKE_SECRET (set on the Convex deployment
 * and in the Next.js server env). Anyone calling Convex directly without it is refused.
 */
export function requireIntakeSecret(secret: string): void {
  const expected = process.env.INTAKE_SECRET;
  if (!expected || !constantTimeEqual(secret, expected)) throw new Error("Not allowed");
}

/** Compare without bailing out at the first difference, so timing does not leak how much matched. */
function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Per-IP limit. "dev" is only ever sent by the route handler outside production. */
export async function rateLimitIp(ctx: MutationCtx, scope: string, ip: string, max: number): Promise<void> {
  if (ip === "dev") return;
  await rateLimit(ctx, `ip:${scope}:${ip.slice(0, 64)}`, max);
}
