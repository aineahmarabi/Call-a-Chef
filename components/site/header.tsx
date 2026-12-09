"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Logo } from "@/components/brand/logo";
import { PhoneCall } from "lucide-react";
import { navLinks } from "@/lib/site-config";
import { telHref } from "@/lib/contact-types";
import { useContact } from "./contact-context";
import { cx as cn } from "@/lib/cx";
import { MagneticCta } from "./magnetic-cta";
import { MenuIcon } from "./icons";

// The menu (Radix dialog + focus trap) loads only when someone opens it.
const MobileMenu = dynamic(() => import("./mobile-menu").then((m) => m.MobileMenu), { ssr: false });

export function Header() {
  const pathname = usePathname();
  // The call button dials the "Call number" from Admin > Settings; without one it is not shown.
  const callHref = telHref(useContact().phone);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);
  const onHero = pathname === "/" && !solid;

  // Transparent at the top; paper + blur + hairline after 24px; hides on scroll down, returns on scroll up.
  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      if (Math.abs(y - last.current) > 6) {
        setHidden(y > last.current && y > 160);
        last.current = y;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[transform,background-color,border-color] duration-300 border-b",
        solid ? "border-line bg-paper/85 backdrop-blur-[12px]" : "border-transparent",
        onHero && "on-hero text-white",
        hidden && !open ? "-translate-y-full md:translate-y-0" : "translate-y-0",
      )}
    >
      <div className="flex h-16 items-center justify-between gap-4 px-6 md:h-[72px] md:gap-6 md:px-13">
        <Link href="/" aria-label="Call a Chef, home" className="shrink-0">
          <Logo mono={onHero} />
        </Link>

        <nav aria-label="Main" className="hidden xl:absolute xl:left-1/2 xl:top-1/2 xl:block xl:-translate-x-1/2 xl:-translate-y-1/2">
          <ul className="flex items-center gap-9">
            {navLinks.filter((l) => l.href !== "/faq" && l.href !== "/pricing").map((l) => {
              const active = pathname === l.href;
              return (
                <li key={l.href} className="relative">
                  <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("link-draw text-[1.0625rem] font-medium transition-colors", onHero ? (active ? "text-white" : "text-white/80 hover:text-white") : active ? "text-ink" : "text-ink-2 hover:text-ink")}>
                    {l.label}
                  </Link>
                  {active && <span aria-hidden className="absolute -bottom-2.5 left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-saffron" />}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          {callHref && (
            <>
              <span className="max-md:hidden -mr-4">
                <MagneticCta href={callHref} className="min-h-11! gap-2.5 px-6! text-[1.0625rem]">
                  <PhoneCall aria-hidden className="size-[1.125rem]" strokeWidth={1.75} />
                  Call a Chef
                </MagneticCta>
              </span>
              <a href={callHref} aria-label="Call a Chef" className="btn min-h-11! aspect-square px-0! md:hidden!">
                <PhoneCall aria-hidden className="size-5" strokeWidth={1.75} />
              </a>
            </>
          )}

          <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => setOpen(true)} className="grid size-11 cursor-pointer place-items-center rounded-lg xl:hidden">
            <MenuIcon className="size-6" />
          </button>
          {open && <MobileMenu onClose={() => setOpen(false)} />}
        </div>
      </div>
    </header>
  );
}
