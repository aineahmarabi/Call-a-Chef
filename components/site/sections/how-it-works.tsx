import Link from "next/link";
import { InView, Reveal } from "../reveal";

const STEPS = [
  ["Choose your preferred cuisine and dishes.", ""],
  ["Indicate the number of guests.", ""],
  ["Select the date, time and cooking location.", ""],
  ["Indicate any dietary requirements or special instructions.", ""],
  ["Agree on the ingredients and shopping arrangements.", ""],
  ["Receive a quotation and confirm your booking.", ""],
  ["A professional chef arrives and prepares your meal.", ""],
] as const;

const DELAYS = ["delay-[0ms]", "delay-[140ms]", "delay-[280ms]", "delay-[420ms]", "delay-[560ms]", "delay-[700ms]", "delay-[840ms]"];

/** S5: horizontal timeline on desktop, vertical on mobile. Dots fill saffron one by one, once. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-16">
      <Reveal>
        <p className="chapter">How it works</p>
        <h2 id="how-h" className="h2 mt-5 max-w-[16ch]">
          How does it work?
        </h2>
      </Reveal>

      <InView className="mt-16">
        <ol className="relative border-l border-ink/20 lg:grid lg:grid-cols-7 lg:border-l-0">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="relative pb-10 pl-8 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-4">
              <p className="chapter hidden lg:block">0{i + 1}</p>
              {/* mobile dot sits on the vertical line; desktop dot sits on the horizontal line */}
              <span aria-hidden className={`absolute -left-[6.5px] top-1.5 size-3 rounded-full bg-ink transition-colors duration-300 group-[.is-in]:bg-saffron lg:hidden ${DELAYS[i]}`} />
              <div aria-hidden className="relative hidden h-3 items-center lg:mt-4 lg:flex">
                <span className="absolute inset-x-0 top-1/2 border-t border-ink/20" />
                <span className={`relative size-3 rounded-full bg-ink transition-colors duration-300 group-[.is-in]:bg-saffron ${DELAYS[i]}`} />
              </div>
              <p className="chapter lg:hidden">0{i + 1}</p>
              <h3 className="mt-2 text-lg font-medium lg:mt-6">{title}</h3>
              {text && <p className="mt-1 text-[1.0625rem] text-ink-2">{text}</p>}
            </li>
          ))}
        </ol>
      </InView>

      <Reveal className="mt-20">
        <p className="h3 text-[clamp(1.5rem,3vw,2rem)]!">You relax. <em>We do the cooking!</em></p>
        <Link href="/how-it-works" className="link-draw mt-8 inline-block font-medium">
          How it works in detail →
        </Link>
      </Reveal>
    </section>
  );
}
