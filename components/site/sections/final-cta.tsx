import Link from "next/link";
import { Reveal } from "../reveal";

/** Closing call to action: the ultimate message and the booking button. */
export function FinalCta() {
  return (
    <section aria-labelledby="final-h" className="mx-auto max-w-300 px-6 py-20 text-center md:px-10 md:py-28">
      <Reveal>
        <h2 id="final-h" className="h2 mx-auto max-w-[14ch] text-[clamp(2.75rem,6vw,4.5rem)]!">
          You crave it. <em>We cook it.</em>
        </h2>
        <p className="lead mx-auto mt-6 max-w-[40ch]">Professional chefs. Personalised menus. Memorable dining experiences.</p>
        <Link href="/book-a-chef" className="btn mt-10">
          Book a Chef <span aria-hidden className="arrow">→</span>
        </Link>
      </Reveal>
    </section>
  );
}
