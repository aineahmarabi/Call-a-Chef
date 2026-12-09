import Link from "next/link";
import { WELCOME } from "@/lib/content";
import { Reveal } from "../reveal";

/** Who we are. Used on the home page and the About page. */
export function Welcome({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const H = heading;
  return (
    <section aria-labelledby="welcome-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-24">
      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-5">
          <p className="chapter">Who we are</p>
          <H id="welcome-h" className={`${heading === "h1" ? "h1 text-[clamp(3rem,6.2vw,5rem)]!" : "h2"} mt-5 max-w-[14ch]`}>
            {WELCOME.heading}
          </H>
        </Reveal>
        <Reveal className="mt-10 space-y-6 lg:col-span-6 lg:col-start-7 lg:mt-2">
          <p className="text-[1.5rem] leading-snug text-ink md:text-[1.875rem]">{WELCOME.body[0]}</p>
          {WELCOME.body.slice(1).map((p) => (
            <p key={p} className="text-lg text-ink-2">{p}</p>
          ))}
          <p className="border-t border-line pt-6 text-xl font-medium text-ink">{WELCOME.closing}</p>
          <Link href="/book-a-chef" className="btn">
            Book a Chef <span aria-hidden className="arrow">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
