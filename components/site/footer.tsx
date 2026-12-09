"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { navLinks, siteConfig } from "@/lib/site-config";
import { socialLinks, telHref, waHref } from "@/lib/contact-types";
import { toLocalDisplay } from "@/lib/phone";
import { useContact } from "./contact-context";

/** Rendered after mount: a prerendered page must not read the clock. */
const noop = () => () => {};
function Year() {
  const y = useSyncExternalStore(noop, () => String(new Date().getFullYear()), () => "");
  return <>{y}</>;
}

const col = "text-[1.0625rem] text-white/70";
const link = "inline-flex min-h-10 items-center transition-colors hover:text-white md:min-h-8";

export function Footer() {
  const contact = useContact();
  const wa = waHref(contact.whatsappNumber, "Hi Call a Chef!");
  const tel = telHref(contact.phone);
  const social = socialLinks(contact);
  return (
    <footer className="footer-dark bg-topbar text-white">
      <div className="mx-auto max-w-300 px-6 pb-6 pt-14 md:px-10 md:pb-8 md:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 md:py-10 lg:grid-cols-4">
          <div className="col-span-2 space-y-3 lg:col-span-1">
            <Logo mono />
            <p className={`${col} max-w-[26ch]`}>Your Cravings. Our Chefs. Your Home.</p>
          </div>
          <nav aria-label="Explore">
            <p className="chapter text-white/60!">Explore</p>
            <ul className={`${col} mt-3`}>
              {navLinks.map((l) => (
                <li key={l.href}><Link className={link} href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Book">
            <p className="chapter text-white/60!">Call</p>
            <ul className={`${col} mt-3`}>
              <li><Link className={link} href="/book-a-chef">Book a Chef</Link></li>
              <li><Link className={link} href="/contact">Contact</Link></li>
              {wa && <li><a className={link} href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <p className="chapter text-white/60!">Get in touch</p>
            <ul className={`${col} mt-3`}>
              {tel && <li><a className={link} href={tel}>{toLocalDisplay(contact.phone)}</a></li>}
              {contact.email && <li><a className={link} href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              <li className="py-1">{contact.serviceArea || siteConfig.serviceArea}</li>
              {siteConfig.hours && <li className="py-1">{siteConfig.hours}</li>}
            </ul>
          </div>
        </div>

        <hr className="border-white/10" />

        <div className={`${col} flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pr-16 pt-4 text-sm md:pr-20`}>
          <p>© <Year /> Call a Chef. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6">
            <li><Link className={link} href="/privacy">Privacy</Link></li>
            <li><Link className={link} href="/terms">Terms</Link></li>
            {social.map(({ name, url }) => (
              <li key={name}><a className={link} href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
            ))}
          </ul>
        </div>

        <p className="mt-4 flex justify-center border-t border-white/10 pt-4 text-sm text-white/70">
          {siteConfig.credit.url ? (
            <a href={siteConfig.credit.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1 transition-colors hover:text-white">
              <span className="underline underline-offset-4">{siteConfig.credit.name}</span>
              <ArrowUpRight aria-hidden className="size-4" />
            </a>
          ) : (
            <span className="inline-flex min-h-10 items-center gap-1">
              <span className="underline underline-offset-4">{siteConfig.credit.name}</span>
              <ArrowUpRight aria-hidden className="size-4" />
            </span>
          )}
        </p>
      </div>
    </footer>
  );
}
