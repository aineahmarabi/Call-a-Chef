import Link from "next/link";
import { BellMark } from "@/components/brand/logo";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Page not found — Call a Chef", description: "We couldn't find that page.", path: "/404", noindex: true });

/** One screen, centred, no header or footer, nothing to scroll. */
export default function NotFound() {
  return (
    <main id="main" className="site flex h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <BellMark className="size-20 -rotate-6" />
      <p className="chapter mt-6">Error 404</p>
      <h1 className="h1 mt-4 max-w-[16ch] text-[clamp(2.5rem,6vw,4.5rem)]!">This page has left the kitchen.</h1>
      <p className="lead mt-5 max-w-[40ch]">We couldn&rsquo;t find what you were looking for.</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Link href="/book-a-chef" className="btn">
          Book a Chef <span aria-hidden className="arrow">→</span>
        </Link>
        <Link href="/" className="link-draw font-medium">Back to home</Link>
      </div>
    </main>
  );
}
