/**
 * Public-intake rate limits (per hour). Counters live in Convex (`rateLimits` table), so they are
 * shared by every serverless instance. Override any value without a deploy by setting the Convex env var:
 *   npx convex env set RATE_LIMIT_GLOBAL_PER_HOUR 600
 */
export const RATE_LIMITS = {
  /** Bookings: per client IP. */
  bookingPerIp: { env: "RATE_LIMIT_BOOKING_PER_IP", fallback: 10 },
  /** Bookings: per phone number. */
  bookingPerPhone: { env: "RATE_LIMIT_BOOKING_PER_PHONE", fallback: 5 },
  /** Bookings: across the whole site. */
  bookingGlobal: { env: "RATE_LIMIT_GLOBAL_PER_HOUR", fallback: 300 },
  /** Contact enquiries: per client IP. */
  enquiryPerIp: { env: "RATE_LIMIT_ENQUIRY_PER_IP", fallback: 10 },
  /** Contact enquiries: per phone number. */
  enquiryPerPhone: { env: "RATE_LIMIT_ENQUIRY_PER_PHONE", fallback: 5 },
  /** Contact enquiries: across the whole site. */
  enquiryGlobal: { env: "RATE_LIMIT_ENQUIRY_GLOBAL_PER_HOUR", fallback: 300 },
} as const;

/** Read a limit: the env var if it is a positive integer, otherwise the default. */
export function limitFor(l: { env: string; fallback: number }): number {
  const n = Number(process.env[l.env]);
  return Number.isInteger(n) && n > 0 ? n : l.fallback;
}
