import Link from "next/link";
import { connection } from "next/server";
import { api } from "@/convex/_generated/api";
import { BellMark } from "@/components/brand/logo";
import { getContact } from "@/lib/contact";
import { waHref } from "@/lib/contact-types";
import { formatDate } from "@/lib/utils";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { CopyRef } from "./copy-ref";
import { WhatsAppGlyph } from "../icons";

const NEXT = [
  ["We discuss your requirements", "Menu, availability and the ingredient arrangement, agreed with you."],
  ["You receive a quotation", "Chef's service fee and any ingredient, transport or staff costs, set out clearly for your approval."],
  ["Your booking is confirmed", "Nothing is bought or cooked until you approve the quotation."],
  ["Sit back and enjoy", "Your chef arrives at the agreed location and prepares your meal."],
] as const;

export async function Confirmation({ refCode }: { refCode: string }) {
  const contact = await getContact();
  await connection(); // per-request: the Convex client (and the lookup) must not run during prerender
  const b = await intakeClient()
    .query(api.bookings.publicByRef, { ref: refCode, secret: intakeSecret() })
    .catch(() => null);
  const helpHref = waHref(contact.whatsappNumber, "Hi Call a Chef, I need help with a booking.");
  if (b === null)
    return (
      <section className="mx-auto flex min-h-[70svh] max-w-300 flex-col justify-center px-6 pb-24 pt-36 md:px-10">
        <h1 className="h2 max-w-[14ch]">
          We couldn&rsquo;t find <em>that one.</em>
        </h1>
        <p className="lead mt-6">{contact.whatsappNumber ? "Check the reference, or message us on WhatsApp and we will look it up." : "Check the reference, or get in touch and we will look it up."}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn">
            Back to home
          </Link>
          {helpHref ? (
            <a href={helpHref} target="_blank" rel="noopener noreferrer" className="btn-line">
              <WhatsAppGlyph /> WhatsApp us
            </a>
          ) : (
            <Link href="/contact" className="btn-line">
              Contact us
            </Link>
          )}
        </div>
      </section>
    );

  const continueHref = waHref(contact.whatsappNumber, `Hi Call a Chef, my booking reference is ${b.ref}.`);
  return (
    <section className="mx-auto max-w-300 px-6 pb-24 pt-32 text-center md:px-10 md:pt-40">
      <BellMark className="ding mx-auto size-16" />
      <h1 className="h1 mt-8">
        Thank you for choosing <em>Call a Chef!</em>
      </h1>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <p className="font-mono text-[2.5rem] leading-none tracking-tight tabular-nums" aria-label={`Reference ${b.ref}`}>
          {b.ref}
        </p>
        <CopyRef value={b.ref} />
      </div>
      <p className="lead mx-auto mt-8 max-w-[52ch]">
        Your booking request has been received. Our team will contact you shortly to discuss your requirements, menu, availability and quotation.
        <span className="mt-2 block">We look forward to cooking for you!</span>
      </p>
      <p className="mx-auto mt-4 max-w-[52ch] text-ink-2">
        {b.cravings.length ? b.cravings.join(", ") : "Menu to be agreed"} for {b.guests}, {formatDate(b.eventDate)}, {b.eventTime}.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        {continueHref && (
          <a href={continueHref} target="_blank" rel="noopener noreferrer" className="btn">
            Continue on WhatsApp <span aria-hidden className="arrow">→</span>
          </a>
        )}
        <Link href="/" className="btn-line">
          Back to home
        </Link>
      </div>

      <div className="mx-auto mt-24 max-w-[34rem] text-left">
        <p className="chapter">What happens next</p>
        <ol className="mt-6">
          {NEXT.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[3rem_1fr] gap-2 border-t border-line py-5 last:border-b">
              <span className="font-mono text-ink-2">0{i + 1}</span>
              <span>
                <span className="block font-medium">{t}</span>
                <span className="mt-1 block text-ink-2">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
