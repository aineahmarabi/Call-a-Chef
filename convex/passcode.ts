import { internalMutation, mutation, query, type MutationCtx } from "./_generated/server";
import { getAuthSessionId } from "@convex-dev/auth/server";
import { requireAdmin } from "./helpers";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";

/**
 * The admin signs in with one 5-digit passcode. No email, no password.
 * - The passcode is stored only as a salted, peppered PBKDF2 hash (the pepper is a server secret outside the database).
 * - It can be set or changed ONLY from the command line with the deployment key (`passcode:set`), never from the website.
 * - 3 wrong tries lock sign-in for one hour (counted from the third wrong try).
 */
const MAX_FAILS = 3;
const LOCK_MS = 60 * 60 * 1000;
const ITERATIONS = 100_000;

const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

/** A server-side secret (Convex env PASSCODE_PEPPER) mixed into every hash. It never lives in the database, so a copy of the data alone cannot be brute-forced. */
function pepper(): string {
  const p = process.env.PASSCODE_PEPPER;
  if (!p || p.length < 32) throw new Error("PASSCODE_PEPPER is not set on this deployment.");
  return p;
}

async function hashPin(pin: string, saltHex: string): Promise<string> {
  const salt = new Uint8Array((saltHex.match(/../g) ?? []).map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin + ":" + pepper()), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256));
}

function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function isFiveDigits(pin: string): boolean {
  return pin.length === 5 && [...pin].every((c) => c >= "0" && c <= "9");
}

/** Obvious passcodes (00000, 12345, 54321...) are refused. */
function weak(pin: string): boolean {
  if (new Set(pin).size === 1) return true;
  return "01234567890".includes(pin) || "09876543210".includes(pin);
}

/**
 * Set or change the admin passcode. Internal: only runnable with the deployment key, e.g.
 *   pnpm exec convex run passcode:set '{"pin":"48213"}' --env-file .env.convex-cloud
 */
export const set = internalMutation({
  args: { pin: v.string() },
  handler: async (ctx, { pin }) => {
    if (!isFiveDigits(pin)) throw new Error("The passcode must be exactly 5 digits.");
    if (weak(pin)) throw new Error("That passcode is too easy to guess. Choose another.");
    let user = await ctx.db.query("users").withIndex("by_role", (q) => q.eq("role", "admin")).first();
    const userId = user?._id ?? (await ctx.db.insert("users", { name: "Admin", role: "admin" }));
    user = null;
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const row = await ctx.db.query("passcode").first();
    const fields = { hash: await hashPin(pin, salt), salt, fails: 0, lockedUntil: 0, userId };
    if (row) await ctx.db.patch(row._id, fields);
    else await ctx.db.insert("passcode", fields);
    return "Passcode saved.";
  },
});

/** Checks a passcode against the stored hash. Wrong tries are counted and saved; the 3rd wrong try locks for an hour. */
async function verifyPin(ctx: MutationCtx, pin: string): Promise<{ userId: Id<"users"> | null; lockedUntil: number | null }> {
  const row = await ctx.db.query("passcode").first();
  if (!row) return { userId: null, lockedUntil: null };
  const now = Date.now();
  if (row.lockedUntil > now) return { userId: null, lockedUntil: row.lockedUntil };
  const good = isFiveDigits(pin) && same(await hashPin(pin, row.salt), row.hash);
  if (good) {
    if (row.fails) await ctx.db.patch(row._id, { fails: 0 });
    return { userId: row.userId, lockedUntil: null };
  }
  const fails = row.fails + 1;
  if (fails >= MAX_FAILS) {
    await ctx.db.patch(row._id, { fails: 0, lockedUntil: now + LOCK_MS });
    return { userId: null, lockedUntil: now + LOCK_MS };
  }
  await ctx.db.patch(row._id, { fails });
  return { userId: null, lockedUntil: null };
}

/** Called by the sign-in provider. Returns the admin's user id, or null. */
export const attempt = internalMutation({
  args: { pin: v.string() },
  handler: async (ctx, { pin }) => (await verifyPin(ctx, pin)).userId,
});

/**
 * Change the passcode from Admin > Settings. Needs the current passcode (wrong tries count toward the same
 * 3-try lock as signing in). Returns a result instead of throwing, so the failure count is saved.
 * All OTHER signed-in sessions are signed out, so a passcode that leaked stops working everywhere.
 */
export const change = mutation({
  args: { current: v.string(), next: v.string() },
  handler: async (ctx, { current, next }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const me = await requireAdmin(ctx);
    if (!isFiveDigits(next)) return { ok: false, error: "The new passcode must be exactly 5 digits." };
    if (weak(next)) return { ok: false, error: "That passcode is too easy to guess. Choose another." };
    if (next === current) return { ok: false, error: "The new passcode must be different from the current one." };
    const checked = await verifyPin(ctx, current);
    if (checked.lockedUntil) return { ok: false, error: "Too many wrong tries. The passcode is locked for an hour." };
    if (!checked.userId || checked.userId !== me._id) return { ok: false, error: "The current passcode is wrong." };
    const row = await ctx.db.query("passcode").first();
    if (!row) return { ok: false, error: "No passcode is set." };
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await ctx.db.patch(row._id, { hash: await hashPin(next, salt), salt, fails: 0, lockedUntil: 0 });
    const keep = await getAuthSessionId(ctx);
    const sessions = await ctx.db.query("authSessions").withIndex("userId", (q) => q.eq("userId", me._id)).collect();
    for (const sess of sessions) {
      if (sess._id === keep) continue;
      const tokens = await ctx.db.query("authRefreshTokens").withIndex("sessionId", (q) => q.eq("sessionId", sess._id)).collect();
      for (const t of tokens) await ctx.db.delete(t._id);
      await ctx.db.delete(sess._id);
    }
    return { ok: true };
  },
});

/** Public, harmless: is a passcode set, and is sign-in locked right now? Lets the screen explain itself. */
export const state = query({
  args: {},
  handler: async (ctx) => {
    const row = await ctx.db.query("passcode").first();
    return { configured: !!row, lockedUntil: row && row.lockedUntil > Date.now() ? row.lockedUntil : null };
  },
});

/** Remove the passcode (sign-in is then impossible until `passcode:set` is run again). CLI only. */
export const clear = internalMutation({
  args: {},
  handler: async (ctx) => {
    const row = await ctx.db.query("passcode").first();
    if (row) await ctx.db.delete(row._id);
    return "Passcode removed. Nobody can sign in until a new one is set.";
  },
});
