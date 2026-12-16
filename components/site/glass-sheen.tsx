"use client";

import { useEffect } from "react";

/**
 * Liquid Glass specular highlight: on devices with a pointer, the sheen on a glass control follows the
 * cursor (--mx / --my on the .lg element). One delegated listener, no per-element work, skipped for
 * reduced motion.
 */
export function GlassSheen() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(".lg");
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    };
    document.addEventListener("pointermove", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", on);
    };
  }, []);
  return null;
}
