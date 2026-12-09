"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";

const ROTATING = ["biriani…", "pilau…", "mahamri & mbaazi…", "fresh seafood…", "something special…"];

/** Types each dish into the placeholder, one at a time (2.5s per dish). Static when motion is reduced. */
function useTypedPlaceholder(paused: boolean) {
  const [text, setText] = useState(ROTATING[0]);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dish = 0;
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const type = () => {
      const word = ROTATING[dish];
      n += 1;
      setText(word.slice(0, n));
      if (n < word.length) timer = setTimeout(type, 70);
      else {
        timer = setTimeout(() => {
          dish = (dish + 1) % ROTATING.length;
          n = 0;
          type();
        }, 1500);
      }
    };
    n = 0;
    type();
    return () => clearTimeout(timer);
  }, [paused]);
  return paused ? ROTATING[0] : text;
}

/** The signature field: "I'm craving ___ [Call a Chef]". Submits to /book?craving=… */
export function CravingForm({ value, onChange, className = "" }: { value: string; onChange: (v: string) => void; className?: string }) {
  const router = useRouter();
  const id = useId();
  const placeholder = useTypedPlaceholder(value.length > 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = value.trim();
        router.push(v ? `/book-a-chef?craving=${encodeURIComponent(v)}` : "/book-a-chef");
      }}
      className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-line sm:bg-card sm:py-1.5 sm:pl-7 sm:pr-1.5 sm:focus-within:outline sm:focus-within:outline-2 sm:focus-within:outline-saffron ${className}`}
    >
      <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-card px-5 focus-within:outline focus-within:outline-2 focus-within:outline-saffron sm:min-h-0 sm:border-0 sm:px-0 sm:focus-within:outline-none">
        <label htmlFor={id} className="shrink-0 text-ink-2">
          I&rsquo;m craving
        </label>
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" className="min-w-0 flex-1 bg-transparent py-3 text-ink placeholder:text-ink-3 focus-visible:outline-none!" />
      </div>
      <button type="submit" className="btn w-full sm:w-auto">
        Book a Chef <span aria-hidden className="arrow">→</span>
      </button>
    </form>
  );
}
