"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Logo } from "@/components/brand/logo";
import { navLinks } from "@/lib/site-config";
import { socialLinks, telHref } from "@/lib/contact-types";
import { toLocalDisplay } from "@/lib/phone";
import { useContact } from "./contact-context";
import { CloseIcon } from "./icons";

/** Right-hand drawer, three quarters wide. Tap outside, Escape, or swipe right to close. Radix gives the focus trap. */
export function MobileMenu({ onClose }: { onClose: () => void }) {
  const contact = useContact();
  const tel = telHref(contact.phone);
  const social = socialLinks(contact);
  const touch = useRef(0);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  // Slide out first, then unmount.
  const close = () => {
    setShown(false);
    setTimeout(onClose, 400);
  };
  const links = [{ href: "/", label: "Home" }, ...navLinks];
  return (
    <Dialog.Root open onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={`fixed inset-0 z-50 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`} />
        <Dialog.Content
          aria-describedby={undefined}
          className={`site fixed bottom-3 right-3 top-3 z-50 flex w-[calc(88%-0.75rem)] max-w-md flex-col rounded-[2rem] lg lg-panel lg-lens-panel px-7 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 transition-[translate,scale,opacity,filter] duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] focus:outline-none ${shown ? "translate-x-0 scale-100 opacity-100 blur-0" : "translate-x-[110%] scale-95 opacity-0 blur-[6px]"}`}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => e.changedTouches[0].clientX - touch.current > 70 && close()}
        >
          <div className="flex h-12 items-center justify-between">
            <Dialog.Title asChild>
              <span>
                <Logo />
              </span>
            </Dialog.Title>
            <Dialog.Close aria-label="Close menu" className="grid size-11 cursor-pointer place-items-center rounded-full">
              <CloseIcon className="size-6" />
            </Dialog.Close>
          </div>
          <nav aria-label="Mobile" className="mt-6 min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_bottom,#000_calc(100%-28px),transparent)]">
            <ul>
              {links.map((l, i) => (
                <li key={l.href} className={`rise relative py-2.5 not-last:after:absolute not-last:after:bottom-0 not-last:after:left-0 not-last:after:h-px not-last:after:w-24 not-last:after:bg-ink/40 ${i === 0 ? "" : i === 1 ? "rise-1" : i === 2 ? "rise-2" : i === 3 ? "rise-3" : "rise-4"}`}>
                  <Link href={l.href} onClick={close} className="block font-semibold text-[1.5rem] leading-[1.25] tracking-[-0.02em]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-4 border-t border-line pt-6 text-base text-ink-2">
            <Link href="/book-a-chef" onClick={close} className="btn w-full">
              Book a Chef <span aria-hidden className="arrow">→</span>
            </Link>
            {tel && <a className="block min-h-6" href={tel}>{toLocalDisplay(contact.phone)}</a>}
            {contact.email && <a className="block min-h-6" href={`mailto:${contact.email}`}>{contact.email}</a>}
            {social.length > 0 && (
              <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-1">
                {social.map(({ name, url }) => (
                  <li key={name}><a className="block min-h-6 underline underline-offset-4" href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
                ))}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
