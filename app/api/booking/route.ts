import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { bookingInputSchema } from "@/lib/validators";
import { clientIp, convexMessage, intakeClient, intakeSecret } from "@/lib/intake";

/** Public booking intake: honeypot + validation here, IP/phone/global rate limits in Convex. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  // Honeypot: pretend success, store nothing, never reach Convex.
  if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website.length > 0) {
    return NextResponse.json({ ref: "CAC-0000-0000" });
  }
  const b = body as { email?: unknown; consent?: unknown };
  if (typeof b?.email !== "string" || !b.email.trim()) return NextResponse.json({ error: "Enter your email address so we can send your confirmation" }, { status: 400 });
  if (b.consent !== true) return NextResponse.json({ error: "Please agree so we can use your details to respond to your request" }, { status: 400 });
  const parsed = bookingInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form" }, { status: 400 });
  try {
    const d = parsed.data;
    const { ref } = await intakeClient().mutation(api.bookings.createPublic, {
      ...d,
      guests: Number(d.guests),
      ip: clientIp(req),
      secret: intakeSecret(),
    });
    return NextResponse.json({ ref });
  } catch (e) {
    const message = convexMessage(e);
    return NextResponse.json({ error: message }, { status: /Too many/.test(message) ? 429 : 400 });
  }
}
