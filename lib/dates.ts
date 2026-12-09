/** Date helpers. All dates are YYYY-MM-DD in Africa/Nairobi (UTC+3, no DST). Pure functions: safe in Convex and the browser. */
const DAY = 86_400_000;
const NAIROBI_OFFSET = 3 * 3_600_000;

function parts(d: string): [number, number, number] {
  const [y, m, day] = d.split("-").map(Number);
  return [y, m, day];
}

export function addDays(d: string, n: number): string {
  const [y, m, day] = parts(d);
  return new Date(Date.UTC(y, m - 1, day + n)).toISOString().slice(0, 10);
}

/** Inclusive number of days from `from` to `to`. */
export function dayCount(from: string, to: string): number {
  const [a, b] = [parts(from), parts(to)];
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / DAY) + 1;
}

export function eachDay(from: string, to: string): string[] {
  return Array.from({ length: dayCount(from, to) }, (_, i) => addDays(from, i));
}

/** Millisecond bounds [start, end) of a Nairobi calendar range. */
export function nairobiBounds(from: string, to: string): { start: number; end: number } {
  const [y, m, d] = parts(from);
  const start = Date.UTC(y, m - 1, d) - NAIROBI_OFFSET;
  return { start, end: start + dayCount(from, to) * DAY };
}

export function nairobiDateOf(ms: number): string {
  return new Date(ms + NAIROBI_OFFSET).toISOString().slice(0, 10);
}

export function monthStart(d: string): string {
  return `${d.slice(0, 7)}-01`;
}

/** "1:00 pm" -> minutes since midnight (for sorting). Unknown formats sort last. */
export function timeToMinutes(t: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)?/i.exec(t.trim());
  if (!m) return 24 * 60;
  let h = Number(m[1]);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return h * 60 + Number(m[2]);
}
