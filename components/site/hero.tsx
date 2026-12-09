"use client";

import { Fragment, useCallback, useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import { HERO_SLIDES as SLIDES } from "@/lib/hero-slides";
import { cx } from "@/lib/cx";
import { BellMark } from "@/components/brand/logo";
import { CravingForm } from "./craving-form";

const INTERVAL = 6000;
const LINES = [["You", "crave", "it."], ["We", "cook", "it."]] as const;

// The loader plays once per page load; moving back to the home page in-app skips it.
let loaderPlayed = false;

function Preloader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(() => { loaderPlayed = true; onDone(); }, 1500);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div aria-hidden className="preloader fixed inset-0 z-[80] grid place-items-center bg-[#1a1a1a] text-white">
      <div className="flex flex-col items-center gap-5">
        <BellMark mono className="size-9" />
        <span className="preloader-bar block h-px w-24 origin-left bg-white/70" />
      </div>
    </div>
  );
}

export function Hero() {
  const [loader, setLoader] = useState(() => !loaderPlayed);
  const [current, setCurrent] = useState(0);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState<number[]>([0, 1]);
  const [value, setValue] = useState("");
  const [tick, setTick] = useState(0);
  const done = useCallback(() => setLoader(false), []);

  const go = useCallback((n: number) => {
    const i = (n + SLIDES.length) % SLIDES.length;
    setCurrent(i);
    setSeen((s) => Array.from(new Set([...s, i, (i + 1) % SLIDES.length])));
  }, []);

  // Auto-advance. Stops while paused, hovered, hidden, or when the visitor asks for reduced motion.
  useEffect(() => {
    if (hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => (document.hidden ? setTick((n) => n + 1) : go(current + 1)), INTERVAL);
    return () => clearTimeout(t);
  }, [current, hover, go, tick]);

  const delay = { "--d": loader ? "1.15s" : "0.1s" } as CSSProperties;

  return (
    <section id="hero" aria-labelledby="hero-h" style={delay} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="h-svh min-h-[40rem]">
      {loader && <Preloader onDone={done} />}

      <div className="relative isolate flex h-full flex-col overflow-hidden rounded-b-3xl bg-[#1a1a1a] text-white md:rounded-b-4xl">
        {SLIDES.map((s, i) =>
          seen.includes(i) ? (
            <div key={s.file} aria-hidden className={cx("absolute inset-0 -z-20 transition-opacity duration-1000 ease-in-out", i === current ? "opacity-100" : "opacity-0")}>
              <Image src={`/images/hero/${s.file}`} alt="" fill priority={i === 0} sizes="100vw" quality={70} className={cx("object-cover", i === current && "hero-zoom")} />
            </div>
          ) : null,
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/40 to-black/80" />

        <div className="flex flex-1 flex-col px-6 pb-24 pt-24 md:px-13 md:pb-10 md:pt-28">
          <div className="hero-fade mt-[8svh] md:flex md:justify-end" style={{ "--o": "0.5s" } as CSSProperties}>
            <p className="max-w-[36ch] text-[1.0625rem] leading-relaxed text-white/80 md:text-base">
              <strong className="font-semibold text-white">Craving something? Tell us.</strong> A professional chef cooks it at your home, office or venue.
            </p>
          </div>

          <div className="mt-auto flex flex-col gap-8 pt-10 md:flex-row md:items-end md:justify-between md:gap-10">
            <div>
            <p className="hero-fade mb-4 text-[1.0625rem] font-medium uppercase tracking-[0.14em] text-white md:text-lg" style={{ "--o": "0.3s" } as CSSProperties}>
              Your Cravings. Our Chefs. Your Home.
            </p>
            <h1 id="hero-h" className="h1 text-[clamp(2.75rem,7.5vw,6.5rem)]! leading-[1]! text-white">
              {LINES.map((line, l) => (
                <span key={l} className="block">
                  {line.map((w, i) => (
                    <Fragment key={w + i}>
                      <span className="word">
                        <span className={cx("word-in", w === "cook" && "text-saffron-soft")} style={{ "--i": l * 3 + i } as CSSProperties}>
                          {w}
                        </span>
                      </span>
                      {i < line.length - 1 ? " " : ""}
                    </Fragment>
                  ))}
                </span>
              ))}
            </h1>
            </div>
            <div className="hero-fade w-full shrink-0 md:mr-14 md:w-[30rem]" style={{ "--o": "0.7s" } as CSSProperties}>
              <CravingForm value={value} onChange={setValue} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
