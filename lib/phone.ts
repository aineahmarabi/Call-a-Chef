/**
 * Kenyan phone helpers. Accepts 07XX…, 01XX…, 7XX…, +2547XX…, 2547XX…
 * and returns E.164 (+2547XXXXXXXX), or null if it is not a valid KE mobile.
 */
export function toE164(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "");
  let national: string;
  if (/^\+254[17]\d{8}$/.test(digits)) national = digits.slice(4);
  else if (/^254[17]\d{8}$/.test(digits)) national = digits.slice(3);
  else if (/^0[17]\d{8}$/.test(digits)) national = digits.slice(1);
  else if (/^[17]\d{8}$/.test(digits)) national = digits;
  else return null;
  return `+254${national}`;
}

export function isValidKePhone(input: string): boolean {
  return toE164(input) !== null;
}

/** +254712345678 -> 0712 345 678 */
export function toLocalDisplay(e164: string): string {
  const m = /^\+254([17]\d{2})(\d{3})(\d{3})$/.exec(e164);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : e164;
}

/**
 * Progressive input formatting as someone types: 0712345678 -> "0712 345 678".
 * +254712345678 / 254712345678 / 712345678 are normalised to the same local form.
 * Anything that is not (yet) a Kenyan number is returned unchanged so we never fight the person typing.
 */
export function formatKeInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  let local: string;
  if (raw.trim().startsWith("+") || digits.startsWith("254")) {
    if (!digits.startsWith("254")) return raw;
    local = "0" + digits.slice(3);
  } else if (/^[17]/.test(digits)) local = "0" + digits;
  else local = digits;
  if (!/^0[17]?\d*$/.test(local) && local.length > 1) return raw;
  local = local.slice(0, 10);
  const a = local.slice(0, 4);
  const b = local.slice(4, 7);
  const c = local.slice(7, 10);
  return [a, b, c].filter(Boolean).join(" ");
}
