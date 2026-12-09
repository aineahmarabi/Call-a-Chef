"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Scroll reveal (opacity 0 to 1, y 16 to 0, 500ms, once). CSS does the motion; this only flips a class. */
export function Reveal({ children, step = 0, className = "" }: { children: ReactNode; step?: 0 | 1 | 2; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${step ? `reveal-${step}` : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Adds `is-in` once, when scrolled into view. Children react with `group-[.is-in]:` classes (CSS does the motion). */
export function InView({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`group ${className}`}>
      {children}
    </div>
  );
}
