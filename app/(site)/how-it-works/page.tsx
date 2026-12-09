import Link from "next/link";
import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { IngredientOptions } from "@/components/site/sections/ingredients";
import { STEPS, INGREDIENTS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMeta({
  title: "How It Works — Great Food in Four Simple Steps | Call a Chef",
  description: "Tell us what you crave, select your chef, confirm your booking and sit back and enjoy. Great food in four simple steps.",
  path: "/how-it-works",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Private chef at home",
          provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
          areaServed: siteConfig.serviceArea,
          description: "A professional chef prepares the meal you choose at your home, office or agreed venue.",
        }}
      />
      <PageHero crumb="How it works" path="/how-it-works" title="Great food in four simple steps." lead="You choose the experience. We bring the chef. You enjoy the food." />

      <section aria-label="The four steps" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-16">
        <ol className="border-b border-line">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid gap-4 border-t border-line py-10 md:py-12 lg:grid-cols-12 lg:gap-6">
              <Reveal className="contents">
                <p className="font-mono text-4xl text-ink-3 md:text-5xl lg:col-span-2" aria-hidden>0{i + 1}</p>
                <div className="lg:col-span-9">
                  <h2 className="h3 text-[clamp(1.5rem,3vw,2.25rem)]!">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title}
                  </h2>
                  <p className="mt-3 max-w-[56ch] text-lg text-ink-2">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <Link href="/book-a-chef" className="btn mt-10">
          Book your chef now <span aria-hidden className="arrow">→</span>
        </Link>
      </section>

      <section aria-labelledby="who-shops-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-20">
        <div className="rounded-xl bg-paper-2 px-6 py-14 md:px-14 md:py-16">
          <Reveal>
            <p className="chapter">Ingredients & shopping arrangements</p>
            <h2 id="who-shops-h" className="h2 mt-5 max-w-[20ch]">{INGREDIENTS.heading}</h2>
          </Reveal>
          <IngredientOptions />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
