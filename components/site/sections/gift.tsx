"use client";

import Link from "next/link";
import { GIFT } from "@/lib/content";
import { waHref } from "@/lib/contact-types";
import { useContact } from "../contact-context";
import { Reveal } from "../reveal";

/** Gift vouchers. Enquiry only: denominations, conditions and payment are not live until management approves them. */
export function Gift() {
  const wa = waHref(useContact().whatsappNumber, GIFT.message);
  return (
    <section aria-labelledby="gift-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
      <div className="rounded-xl bg-paper-2 px-6 py-14 md:px-14 md:py-16 lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-6">
          <p className="chapter">Gift a culinary experience</p>
          <h2 id="gift-h" className="h2 mt-5 max-w-[16ch]">{GIFT.heading}</h2>
          <div className="mt-6 max-w-[48ch] space-y-4 text-lg text-ink-2">
            {GIFT.body.map((p) => (<p key={p}>{p}</p>))}
          </div>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-10">
              {GIFT.button} <span aria-hidden className="arrow">→</span>
            </a>
          ) : (
            <Link href="/contact" className="btn mt-10">
              {GIFT.button} <span aria-hidden className="arrow">→</span>
            </Link>
          )}
        </Reveal>
        <Reveal className="mt-12 lg:col-span-5 lg:col-start-8 lg:mt-2">
          <p className="font-medium">{GIFT.lead}</p>
          <ul className="mt-4">
            {GIFT.list.map((x) => (
              <li key={x} className="border-t border-line py-3.5 last:border-b">{x}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
