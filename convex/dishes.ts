import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireIntakeSecret } from "./helpers";
import { specialityV } from "./schema";

const ingredientV = v.object({ name: v.string(), qtyPerServing: v.number(), unit: v.string() });
const fields = {
  name: v.string(),
  cuisine: specialityV,
  defaultIngredients: v.array(ingredientV),
  photoStorageId: v.optional(v.id("_storage")),
  alt: v.optional(v.string()),
  featured: v.optional(v.boolean()),
};

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = (await ctx.db.query("dishes").collect()).sort((a, b) => a.name.localeCompare(b.name));
    return await Promise.all(rows.map(async (d) => ({ ...d, photoUrl: d.photoStorageId ? await ctx.storage.getUrl(d.photoStorageId) : null })));
  },
});

export const create = mutation({
  args: fields,
  handler: async (ctx, a) => {
    await requireAdmin(ctx);
    if (!a.name.trim()) throw new Error("Dish name required");
    if (a.featured && !a.photoStorageId) throw new Error("Add a photo before showing a dish on the home page.");
    return await ctx.db.insert("dishes", { ...a, name: a.name.trim() });
  },
});

export const update = mutation({
  args: { id: v.id("dishes"), ...fields },
  handler: async (ctx, { id, ...a }) => {
    await requireAdmin(ctx);
    if (!a.name.trim()) throw new Error("Dish name required");
    if (a.featured && !a.photoStorageId) throw new Error("Add a photo before showing a dish on the home page.");
    const old = await ctx.db.get(id);
    if (old?.photoStorageId && old.photoStorageId !== a.photoStorageId) await ctx.storage.delete(old.photoStorageId);
    await ctx.db.patch(id, { ...a, name: a.name.trim() });
  },
});

export const remove = mutation({
  args: { id: v.id("dishes") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const d = await ctx.db.get(id);
    if (d?.photoStorageId) await ctx.storage.delete(d.photoStorageId);
    await ctx.db.delete(id);
  },
});

/** The home page strip: featured dishes with a photo, oldest first. */
export const featuredPublic = query({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    requireIntakeSecret(secret);
    const rows = (await ctx.db.query("dishes").collect()).filter((d) => d.featured && d.photoStorageId);
    const out = await Promise.all(rows.map(async (d) => ({ id: d._id, name: d.name, alt: d.alt || d.name, url: await ctx.storage.getUrl(d.photoStorageId!) })));
    return out.filter((d): d is typeof d & { url: string } => !!d.url);
  },
});
