import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { SERVICES } from "@/lib/services";
import { pageMeta } from "@/lib/seo";
import { SERVICES_INTRO } from "@/lib/content";

export const metadata = pageMeta({
  title: "Our Services — Private Chefs for Every Occasion | Call a Chef",
  description: "Private and personal chefs, family meals, romantic dinners, birthdays, small parties, corporate dining and special culinary experiences, cooked in your home or chosen venue.",
  path: "/services",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="Services" path="/services" title={<>More than just a meal. <em>An entire culinary experience.</em></>} lead={SERVICES_INTRO.intro} />

      <section aria-label="Services" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-3 lg:sticky lg:top-32 lg:self-start">
            <p className="chapter">What we do</p>
            <ul className="mt-6 hidden space-y-1 lg:block">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <a href={`#${s.slug}`} className="link-draw inline-block py-1 text-ink-2 hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-10 space-y-14 md:space-y-16 lg:col-span-8 lg:col-start-5 lg:mt-0">
            {SERVICES.map((s, i) => (
              <li key={s.slug} id={s.slug} className="scroll-mt-28">
                <Reveal>
                  <p className="chapter">0{i + 1}</p>
                  <h2 className="mt-3 font-semibold text-[2rem] leading-tight tracking-[-0.01em] md:text-[2.5rem]">{s.title}</h2>
                  <p className="mt-4 max-w-[52ch] text-lg text-ink-2">{s.body}</p>
                  {s.detail && <p className="mt-3 max-w-[52ch] text-lg text-ink-2">{s.detail}</p>}
                  <Link href={`/book-a-chef?occasion=${s.slug}`} className="link-draw mt-6 inline-block font-medium">
                    Book this service →
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
