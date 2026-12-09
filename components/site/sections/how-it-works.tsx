import Link from "next/link";
import { STEPS } from "@/lib/content";
import { InView, Reveal } from "../reveal";

const DELAYS = ["delay-[0ms]", "delay-[140ms]", "delay-[280ms]", "delay-[420ms]"];

/** Four steps: a horizontal timeline on desktop, vertical on mobile. Dots fill in one by one, once. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <Reveal>
        <p className="chapter">How it works</p>
        <h2 id="how-h" className="h2 mt-5 max-w-[18ch]">Great food in four simple steps.</h2>
      </Reveal>

      <InView className="mt-16">
        <ol className="relative border-l border-ink/20 lg:grid lg:grid-cols-4 lg:border-l-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative pb-10 pl-8 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8">
              <p className="chapter hidden lg:block">Step {i + 1}</p>
              <span aria-hidden className={`absolute -left-[6.5px] top-1.5 size-3 rounded-full bg-ink transition-colors duration-300 group-[.is-in]:bg-saffron lg:hidden ${DELAYS[i]}`} />
              <div aria-hidden className="relative hidden h-3 items-center lg:mt-4 lg:flex">
                <span className="absolute inset-x-0 top-1/2 border-t border-ink/20" />
                <span className={`relative size-3 rounded-full bg-ink transition-colors duration-300 group-[.is-in]:bg-saffron ${DELAYS[i]}`} />
              </div>
              <p className="chapter lg:hidden">Step {i + 1}</p>
              <h3 className="mt-2 text-xl font-medium lg:mt-6">{s.title}</h3>
              <p className="mt-2 text-[1.0625rem] text-ink-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </InView>

      <Reveal className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-4">
        <Link href="/book-a-chef" className="btn">
          Book your chef now <span aria-hidden className="arrow">→</span>
        </Link>
        <Link href="/how-it-works" className="link-draw font-medium">How it works in detail →</Link>
      </Reveal>
    </section>
  );
}
