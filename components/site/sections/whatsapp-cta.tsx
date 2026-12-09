"use client";

import Link from "next/link";
import { WHATSAPP } from "@/lib/content";
import { waHref } from "@/lib/contact-types";
import { useContact } from "../contact-context";
import { WhatsAppGlyph } from "../icons";
import { Reveal } from "../reveal";

export function WhatsAppCta() {
  const wa = waHref(useContact().whatsappNumber, WHATSAPP.message);
  return (
    <section aria-labelledby="wa-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
      <Reveal className="rounded-xl bg-card px-6 py-12 text-center md:px-14 md:py-14">
        <h2 id="wa-h" className="h2 mx-auto max-w-[16ch]">{WHATSAPP.heading}</h2>
        <div className="mx-auto mt-6 max-w-[44ch] space-y-1 text-lg text-ink-2">
          {WHATSAPP.body.map((p) => (<p key={p}>{p}</p>))}
        </div>
        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-8">
            <WhatsAppGlyph /> {WHATSAPP.button}
          </a>
        ) : (
          <Link href="/contact" className="btn mt-8">Get in touch <span aria-hidden className="arrow">→</span></Link>
        )}
      </Reveal>
    </section>
  );
}
