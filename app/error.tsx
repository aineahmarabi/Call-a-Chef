"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BellMark } from "@/components/brand/logo";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="site flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <BellMark className="size-16" />
      <h1 className="h1 mt-8 max-w-[14ch] text-[clamp(3rem,6vw,5rem)]!">Something boiled over.</h1>
      <p className="lead mt-6">
        An unexpected error occurred. Please try again — if it keeps happening,{" "}
        <Link href="/contact" className="link-draw text-ink">contact us</Link>.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn">Try again</button>
        <Link href="/" className="btn-line">Back to home</Link>
      </div>
    </div>
  );
}
