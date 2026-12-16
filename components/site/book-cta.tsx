"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * A "Book a Chef" button that appears once the visitor has fully left the hero (home page)
 * or scrolled a little (every other page). Never shown on the booking pages themselves.
 */
export function BookCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const hidden = pathname.startsWith("/book-a-chef");

  useEffect(() => {
    if (hidden) return;
    const hero = pathname === "/" ? document.getElementById("hero") : null;
    if (hero) {
      // Visible only after the hero has scrolled completely off the top of the screen.
      const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.bottom <= 0));
      io.observe(hero);
      return () => io.disconnect();
    }
    const onScroll = () => setShow(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, hidden]);

  // Step aside once the footer is about to reach the button, so it never covers the footer text or credit.
  useEffect(() => {
    if (hidden) return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { rootMargin: "0px 0px -96px 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, [pathname, hidden]);

  if (hidden) return null;
  const visible = show && !atFooter;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center pl-4 pr-20 md:bottom-8 md:px-4">
      <Link
        href="/book-a-chef"
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        className={`btn lg lg-dark lg-press lg-float lg-lens-btn pointer-events-auto w-full rounded-full md:w-auto md:px-10 ${visible ? "translate-y-0 scale-100 opacity-100 blur-0" : "pointer-events-none! translate-y-6 scale-90 opacity-0 blur-[6px]"}`}
      >
        Book a Chef <span aria-hidden className="arrow">→</span>
      </Link>
    </div>
  );
}
