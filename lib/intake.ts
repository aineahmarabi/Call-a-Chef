import "server-only";
import { ConvexHttpClient } from "convex/browser";

/**
 * Server-side door to Convex for the public forms. The route handlers use this so they can
 * see the caller's IP, apply the honeypot, and present INTAKE_SECRET (Convex refuses calls without it).
 */
export function intakeClient(): ConvexHttpClient {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
  return new ConvexHttpClient(url);
}

export function intakeSecret(): string {
  const s = process.env.INTAKE_SECRET;
  if (!s) throw new Error("INTAKE_SECRET is not set");
  return s;
}

/** Caller IP. On Vercel `x-forwarded-for` is set by the platform. Outside production we send "dev" so local testing is not throttled by IP. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = fwd || req.headers.get("x-real-ip") || "";
  if (ip) return process.env.NODE_ENV === "production" ? ip : "dev";
  return process.env.NODE_ENV === "production" ? "unknown" : "dev";
}

/** Pull the human message out of a Convex server error. */
export function convexMessage(e: unknown): string {
  const m = e instanceof Error ? e.message : "";
  const hit = /Uncaught Error: ([^\n]+)/.exec(m);
  return hit ? hit[1].replace(/\s+at .*$/, "") : "Something went wrong. Please try again, or contact us.";
}
