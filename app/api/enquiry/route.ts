import { NextResponse } from "next/server";
import { api } from "@/convex/_generated/api";
import { enquiryInputSchema } from "@/lib/validators";
import { clientIp, convexMessage, intakeClient, intakeSecret } from "@/lib/intake";

/** Public contact-form intake: honeypot + validation here, IP/phone/global rate limits in Convex. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website.length > 0) {
    return NextResponse.json({ ok: true });
  }
  const parsed = enquiryInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form" }, { status: 400 });
  try {
    await intakeClient().mutation(api.enquiries.create, { ...parsed.data, ip: clientIp(req), secret: intakeSecret() });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = convexMessage(e);
    return NextResponse.json({ error: message }, { status: /Too many/.test(message) ? 429 : 400 });
  }
}
