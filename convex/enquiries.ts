import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { rateLimit, rateLimitIp, requireAdmin, requireIntakeSecret } from "./helpers";
import { toE164 } from "../lib/phone";
import { RATE_LIMITS, limitFor } from "../lib/limits";
import { enquiryInputSchema } from "../lib/validators";

/* Public: the contact form. Mirrors bookings.createPublic (honeypot, E.164 phone, rate limits). */
export const create = mutation({
  args: {
    name: v.string(),
    phone: v.string(),
    message: v.string(),
    craving: v.optional(v.string()),
    website: v.optional(v.string()),
    ip: v.string(),
    secret: v.string(),
  },
  handler: async (ctx, args) => {
    requireIntakeSecret(args.secret);
    // Honeypot: pretend success, store nothing.
    if (args.website && args.website.length > 0) return { ok: true };
    const parsed = enquiryInputSchema.safeParse(args);
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Please check the form");
    const phone = toE164(parsed.data.phone);
    if (!phone) throw new Error("Enter a valid Kenyan mobile number");
    await rateLimitIp(ctx, "enquiry", args.ip, limitFor(RATE_LIMITS.enquiryPerIp));
    await rateLimit(ctx, `enquiry:${phone}`, limitFor(RATE_LIMITS.enquiryPerPhone));
    await rateLimit(ctx, "enquiry:global", limitFor(RATE_LIMITS.enquiryGlobal));
    await ctx.db.insert("enquiries", {
      name: parsed.data.name,
      phone,
      message: parsed.data.message,
      craving: parsed.data.craving || undefined,
      status: "unread",
      createdAt: Date.now(),
    });
    return { ok: true };
  },
});

/** Admin: newest first, optionally one status. Bounded (200). */
export const list = query({
  args: { status: v.optional(v.union(v.literal("unread"), v.literal("read"), v.literal("archived"))) },
  handler: async (ctx, { status }) => {
    await requireAdmin(ctx);
    const q = status ? ctx.db.query("enquiries").withIndex("by_status", (i) => i.eq("status", status)) : ctx.db.query("enquiries");
    return await q.order("desc").take(200);
  },
});

export const setStatus = mutation({
  args: { id: v.id("enquiries"), status: v.union(v.literal("unread"), v.literal("read"), v.literal("archived")) },
  handler: async (ctx, { id, status }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(id, { status });
  },
});
