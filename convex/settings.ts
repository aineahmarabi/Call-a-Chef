import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { requireAdmin, requireIntakeSecret } from "./helpers";

export const get = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "singleton")).unique();
  },
});

const SOCIALS = ["facebook", "instagram", "tiktok", "linkedin", "x", "youtube"] as const;

/** Blank is allowed (it hides the item on the site). Anything else must be well formed: links are https only. */
function checkContact(a: { whatsappNumber: string; phone?: string; email?: string } & Partial<Record<(typeof SOCIALS)[number], string>>) {
  const e164 = /^\+254[17]\d{8}$/;
  if (a.whatsappNumber && !e164.test(a.whatsappNumber)) throw new Error("The WhatsApp number is not a valid Kenyan mobile number.");
  if (a.phone && !e164.test(a.phone)) throw new Error("The phone number is not a valid Kenyan mobile number.");
  if (a.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) throw new Error("The email address is not valid.");
  for (const k of SOCIALS) {
    const u = a[k];
    if (!u) continue;
    let ok = false;
    try {
      ok = new URL(u).protocol === "https:";
    } catch {}
    if (!ok) throw new Error(`The ${k} link must be a full address starting with https://`);
  }
}

export const update = mutation({
  args: {
    businessName: v.string(),
    whatsappNumber: v.string(),
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    instagram: v.optional(v.string()),
    facebook: v.optional(v.string()),
    tiktok: v.optional(v.string()),
    x: v.optional(v.string()),
    youtube: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    serviceArea: v.string(),
    pdfHeader: v.string(),
    templateCustomer: v.optional(v.string()),
    templateChef: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    let a = args;
    checkContact(a);
    // A blank value removes the field (an explicit undefined makes patch delete it), which hides it on the site.
    const blank = (x: string | undefined) => (x && x.trim() ? x.trim() : undefined);
    a = { ...a, phone: blank(a.phone), email: blank(a.email), instagram: blank(a.instagram), facebook: blank(a.facebook), tiktok: blank(a.tiktok), linkedin: blank(a.linkedin), x: blank(a.x), youtube: blank(a.youtube) };
    const s = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "singleton")).unique();
    if (s) await ctx.db.patch(s._id, a);
    else
      await ctx.db.insert("settings", {
        key: "singleton",
        currency: "KES",
        bookingCounter: 0,
        ...a,
      });
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") return null;
    return { email: user.email ?? "", name: user.name ?? null };
  },
});

/** The website: only what is meant to be public. Empty values mean "hide it". */
export const publicContact = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireIntakeSecret(secret);
    const s = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "singleton")).unique();
    return {
      whatsappNumber: s?.whatsappNumber ?? "",
      phone: s?.phone ?? "",
      email: s?.email ?? "",
      serviceArea: s?.serviceArea ?? "",
      socials: { instagram: s?.instagram ?? "", facebook: s?.facebook ?? "", tiktok: s?.tiktok ?? "", linkedin: s?.linkedin ?? "", x: s?.x ?? "", youtube: s?.youtube ?? "" },
    };
  },
});
