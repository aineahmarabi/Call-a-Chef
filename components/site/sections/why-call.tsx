import Link from "next/link";
import { Reveal } from "../reveal";

/** The brief's opening, kept to three lines: the feeling, the offer, the positioning. */
export function WhyCall() {
  return (
    <section aria-labelledby="why-h" className="mx-auto max-w-300 px-6 py-20 md:px-10 md:py-28">
      <Reveal>
        <p className="chapter">Why cook when you can call a chef?</p>
        <h2 id="why-h" className="h2 mt-5 max-w-[20ch]">
          Good food should never be reserved for <em>special occasions.</em>
        </h2>
      </Reveal>
      <Reveal className="mt-12 max-w-[44rem] space-y-6 md:mt-16">
        <p className="text-[1.5rem] leading-snug text-ink md:text-[1.875rem]">
          All you need is a beautifully prepared meal, the people you love and the comfort of your own home.
        </p>
        <p className="text-lg text-ink-2">
          <strong className="font-semibold text-ink">Just call a chef!</strong> We bring professional chefs and the entire cooking experience to you. This is not food delivery.
        </p>
        <Link href="/book-a-chef" className="link-draw inline-block pt-2 font-medium text-ink">Book a Chef →</Link>
      </Reveal>
    </section>
  );
}
