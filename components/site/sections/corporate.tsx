"use client";

import Link from "next/link";
import { CORPORATE } from "@/lib/content";
import { waHref } from "@/lib/contact-types";
import { useContact } from "../contact-context";
import { DishPhoto } from "../dish-photo";
import { CheckIcon } from "../icons";
import { Reveal } from "../reveal";

/** Corporate & institutional services. The enquiry goes by WhatsApp when a number is set, otherwise to /contact. */
export function Corporate() {
  const wa = waHref(useContact().whatsappNumber, CORPORATE.message);
  return (
    <section aria-labelledby="corp-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-6">
          <p className="chapter">Corporate & institutional services</p>
          <h2 id="corp-h" className="h2 mt-5 max-w-[18ch]">{CORPORATE.heading}</h2>
          <div className="mt-6 max-w-[48ch] space-y-4 text-lg text-ink-2">
            {CORPORATE.body.map((p) => (<p key={p}>{p}</p>))}
            <p>{CORPORATE.closing}</p>
          </div>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-10">
              {CORPORATE.button} <span aria-hidden className="arrow">→</span>
            </a>
          ) : (
            <Link href="/contact" className="btn mt-10">
              {CORPORATE.button} <span aria-hidden className="arrow">→</span>
            </Link>
          )}
        </Reveal>
        <Reveal className="mt-12 lg:col-span-5 lg:col-start-8 lg:mt-2">
          <DishPhoto file="24.jpg" alt="A catered executive lunch laid out on a boardroom table" ratio="aspect-[3/2]" sizes="(min-width: 1024px) 480px, 100vw" className="mb-8" />
          <p className="font-medium">{CORPORATE.lead}</p>
          <ul className="mt-4">
            {CORPORATE.list.map((x) => (
              <li key={x} className="flex items-start gap-3 border-t border-line py-3.5 last:border-b">
                <CheckIcon className="mt-1.5 size-4 shrink-0" />
                {x}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
