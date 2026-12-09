import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireIntakeSecret } from "./helpers";

const clean = (s: string | undefined) => (s ?? "").trim();

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/* ───────── Testimonials ───────── */

export const testimonialsList = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("testimonials").order("desc").collect();
    return await Promise.all(rows.map(async (t) => ({ ...t, photoUrl: t.photoStorageId ? await ctx.storage.getUrl(t.photoStorageId) : null })));
  },
});

const testimonialFields = {
  name: v.string(),
  quote: v.string(),
  context: v.optional(v.string()),
  photoStorageId: v.optional(v.id("_storage")),
  consent: v.boolean(),
  showOnSite: v.boolean(),
};

function checkTestimonial(a: { name: string; quote: string; consent: boolean; showOnSite: boolean }) {
  if (!clean(a.name)) throw new Error("Enter the customer's name.");
  if (clean(a.quote).length < 10) throw new Error("Enter the testimonial.");
  if (a.showOnSite && !a.consent) throw new Error("Tick the consent box before showing a testimonial on the website.");
}

export const testimonialSave = mutation({
  args: { id: v.optional(v.id("testimonials")), ...testimonialFields },
  handler: async (ctx, { id, ...a }) => {
    await requireAdmin(ctx);
    checkTestimonial(a);
    const row = { ...a, name: clean(a.name), quote: clean(a.quote), context: clean(a.context) || undefined };
    if (id) {
      const old = await ctx.db.get(id);
      if (!old) throw new Error("Not found");
      if (old.photoStorageId && old.photoStorageId !== row.photoStorageId) await ctx.storage.delete(old.photoStorageId);
      await ctx.db.patch(id, row);
    } else {
      await ctx.db.insert("testimonials", { ...row, createdAt: Date.now() });
    }
  },
});

export const testimonialRemove = mutation({
  args: { id: v.id("testimonials") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const t = await ctx.db.get(id);
    if (!t) return;
    if (t.photoStorageId) await ctx.storage.delete(t.photoStorageId);
    await ctx.db.delete(id);
  },
});

/** The website: only consented, switched-on testimonials. */
export const testimonialsPublic = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireIntakeSecret(secret);
    const rows = (await ctx.db.query("testimonials").order("desc").collect()).filter((t) => t.consent && t.showOnSite);
    return await Promise.all(
      rows.map(async (t) => ({ id: t._id, name: t.name, quote: t.quote, context: t.context ?? "", photoUrl: t.photoStorageId ? await ctx.storage.getUrl(t.photoStorageId) : null })),
    );
  },
});

/* ───────── Gallery ───────── */

export const galleryList = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("galleryPhotos").order("desc").collect();
    return await Promise.all(rows.map(async (g) => ({ ...g, url: await ctx.storage.getUrl(g.storageId) })));
  },
});

const galleryFields = {
  dish: v.string(),
  cuisine: v.string(),
  occasion: v.optional(v.string()),
  alt: v.string(),
  showOnSite: v.boolean(),
};

export const galleryCreate = mutation({
  args: { storageId: v.id("_storage"), ...galleryFields },
  handler: async (ctx, a) => {
    await requireAdmin(ctx);
    if (!clean(a.dish) || !clean(a.cuisine)) throw new Error("Enter the dish and pick a cuisine.");
    await ctx.db.insert("galleryPhotos", { ...a, dish: clean(a.dish), alt: clean(a.alt) || clean(a.dish), occasion: clean(a.occasion) || undefined, createdAt: Date.now() });
  },
});

export const galleryUpdate = mutation({
  args: { id: v.id("galleryPhotos"), ...galleryFields },
  handler: async (ctx, { id, ...a }) => {
    await requireAdmin(ctx);
    if (!clean(a.dish) || !clean(a.cuisine)) throw new Error("Enter the dish and pick a cuisine.");
    await ctx.db.patch(id, { ...a, dish: clean(a.dish), alt: clean(a.alt) || clean(a.dish), occasion: clean(a.occasion) || undefined });
  },
});

export const galleryRemove = mutation({
  args: { id: v.id("galleryPhotos") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const g = await ctx.db.get(id);
    if (!g) return;
    await ctx.storage.delete(g.storageId);
    await ctx.db.delete(id);
  },
});

export const galleryPublic = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireIntakeSecret(secret);
    const rows = (await ctx.db.query("galleryPhotos").order("desc").collect()).filter((g) => g.showOnSite);
    const out = await Promise.all(rows.map(async (g) => ({ id: g._id, dish: g.dish, cuisine: g.cuisine, occasion: g.occasion, alt: g.alt, url: await ctx.storage.getUrl(g.storageId) })));
    return out.filter((g): g is typeof g & { url: string } => !!g.url);
  },
});
