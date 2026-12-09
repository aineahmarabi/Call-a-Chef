import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireIntakeSecret } from "./helpers";
import { specialityV } from "./schema";
import { toE164 } from "../lib/phone";
import { SPECIALITY_LABEL } from "../lib/constants";

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const chefs = await ctx.db.query("chefs").collect();
    return await Promise.all(
      chefs.map(async (c) => ({
        ...c,
        photoUrl: c.photoStorageId ? await ctx.storage.getUrl(c.photoStorageId) : null,
      })),
    );
  },
});

export const get = query({
  args: { id: v.id("chefs") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const chef = await ctx.db.get(id);
    if (!chef) return null;
    const [unavailability, bookings] = await Promise.all([
      ctx.db.query("chefUnavailability").withIndex("by_chef", (q) => q.eq("chefId", id)).collect(),
      ctx.db.query("bookings").withIndex("by_chef", (q) => q.eq("chefId", id)).collect(),
    ]);
    return {
      chef: { ...chef, photoUrl: chef.photoStorageId ? await ctx.storage.getUrl(chef.photoStorageId) : null },
      unavailability: unavailability.sort((a, b) => a.date.localeCompare(b.date)),
      bookings: bookings.sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
    };
  },
});

/** Chefs for a booking date: flags speciality match, clash and blocked dates. */
export const forAssignment = query({
  args: { date: v.string(), bookingId: v.optional(v.id("bookings")) },
  handler: async (ctx, { date, bookingId }) => {
    await requireAdmin(ctx);
    const chefs = (await ctx.db.query("chefs").collect()).filter((c) => c.active);
    return await Promise.all(
      chefs.map(async (c) => {
        const booked = (
          await ctx.db.query("bookings").withIndex("by_chef_date", (q) => q.eq("chefId", c._id).eq("eventDate", date)).collect()
        ).filter((b) => b._id !== bookingId && b.status !== "cancelled" && b.status !== "completed");
        const blocked = await ctx.db
          .query("chefUnavailability")
          .withIndex("by_chef_date", (q) => q.eq("chefId", c._id).eq("date", date))
          .first();
        return {
          _id: c._id,
          name: c.name,
          specialities: c.specialities,
          clashRef: booked[0]?.ref ?? null,
          blocked: blocked ? (blocked.reason ?? "Unavailable") : null,
        };
      }),
    );
  },
});

const chefFields = {
  name: v.string(),
  phone: v.string(),
  specialities: v.array(specialityV),
  active: v.boolean(),
  notes: v.optional(v.string()),
  photoStorageId: v.optional(v.id("_storage")),
  showOnSite: v.optional(v.boolean()),
  experience: v.optional(v.string()),
  expertise: v.optional(v.string()),
  credentials: v.optional(v.string()),
  signatureDishes: v.optional(v.string()),
  languages: v.optional(v.string()),
  availability: v.optional(v.string()),
};

/** The client sends "" for a cleared field (JSON drops undefined), so blanks become unset here. */
const PUBLIC_TEXT = ["experience", "expertise", "credentials", "signatureDishes", "languages", "availability"] as const;
function cleaned<T extends Record<string, unknown>>(a: T): T {
  const out: Record<string, unknown> = { ...a };
  for (const k of PUBLIC_TEXT) {
    const x = out[k];
    out[k] = typeof x === "string" && x.trim() ? x.trim() : undefined;
  }
  return out as T;
}

export const create = mutation({
  args: chefFields,
  handler: async (ctx, a) => {
    await requireAdmin(ctx);
    const phone = toE164(a.phone);
    if (!phone || !a.name.trim()) throw new Error("Name and a valid phone are required");
    return await ctx.db.insert("chefs", { ...cleaned(a), name: a.name.trim(), phone });
  },
});

export const update = mutation({
  args: { id: v.id("chefs"), ...chefFields },
  handler: async (ctx, { id, ...a }) => {
    await requireAdmin(ctx);
    const phone = toE164(a.phone);
    if (!phone) throw new Error("Invalid phone");
    await ctx.db.patch(id, { ...cleaned(a), phone });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const blockDate = mutation({
  args: { chefId: v.id("chefs"), date: v.string(), reason: v.optional(v.string()) },
  handler: async (ctx, a) => {
    await requireAdmin(ctx);
    const exists = await ctx.db.query("chefUnavailability").withIndex("by_chef_date", (q) => q.eq("chefId", a.chefId).eq("date", a.date)).first();
    if (!exists) await ctx.db.insert("chefUnavailability", a);
  },
});
export const unblockDate = mutation({
  args: { id: v.id("chefUnavailability") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    await ctx.db.delete(id);
  },
});

/** The /chefs page. Only chefs marked "show on website"; never their phone or internal notes. */
export const publicList = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireIntakeSecret(secret);
    const chefs = (await ctx.db.query("chefs").collect()).filter((c) => c.active && c.showOnSite);
    return await Promise.all(
      chefs.map(async (c) => ({
        id: c._id,
        name: c.name,
        specialities: c.specialities.map((s) => SPECIALITY_LABEL[s]),
        experience: c.experience ?? "",
        expertise: (c.expertise ?? "").split(",").map((x) => x.trim()).filter(Boolean),
        credentials: (c.credentials ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
        signatureDishes: (c.signatureDishes ?? "").split(",").map((x) => x.trim()).filter(Boolean),
        languages: (c.languages ?? "").split(",").map((x) => x.trim()).filter(Boolean),
        availability: c.availability ?? "",
        photoUrl: c.photoStorageId ? await ctx.storage.getUrl(c.photoStorageId) : null,
      })),
    );
  },
});
