"use client";

import { useEffect, useState } from "react";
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
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const onHero = pathname === "/" && !solid;

  // Liquid Glass capsule: clear glass over the hero, regular glass after 24px, and it draws in tighter once you scroll.
  // Always visible, on phones too.
  useEffect(() => {
    const on = () => {
      setSolid(window.scrollY > 24);
      setCompact(window.scrollY > 120);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4",
        onHero && "on-hero text-white",
      )}
    >
      <div
        className={cn(
          "glass-capsule pointer-events-auto relative mx-auto flex items-center justify-between gap-4 rounded-full px-5 md:gap-6 md:px-8",
          compact ? "h-14 max-w-6xl" : "h-16 max-w-7xl md:h-[72px]",
        )}
      >
        {/* Two glass layers cross-fade: clear over the hero photo, regular once the page scrolls. */}
        <span aria-hidden className={cn("lg lg-clear lg-rim lg-lens-wide lg-fill rounded-[inherit] transition-opacity duration-500", onHero ? "opacity-100" : "opacity-0")} />
        <span aria-hidden className={cn("lg lg-rim lg-lens-wide lg-fill rounded-[inherit] [--lg-a:0.68] transition-opacity duration-500", onHero ? "opacity-0" : "opacity-100")} />
        <Link href="/" aria-label="Call a Chef, home" className="shrink-0">
          <Logo mono={onHero} />
        </Link>

        <nav aria-label="Main" className="hidden xl:absolute xl:left-1/2 xl:top-1/2 xl:block xl:-translate-x-1/2 xl:-translate-y-1/2">
          <ul className="flex items-center gap-9">
            {navLinks.filter((l) => l.main).map((l) => {
              const active = pathname === l.href;
              return (
                <li key={l.href} className="relative">
                  <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("link-draw whitespace-nowrap text-[1.0625rem] font-medium transition-colors", onHero ? (active ? "text-white" : "text-white/80 hover:text-white") : active ? "text-ink" : "text-ink-2 hover:text-ink")}>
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
