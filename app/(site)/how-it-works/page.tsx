import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { IngredientsPanel } from "@/components/site/sections/ingredients";
import { pageMeta } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMeta({
  title: "How It Works — Call a Chef",
  description: "Seven simple steps from craving to table: choose your dishes, set the date and place, agree the ingredients, confirm your quotation, and a professional chef cooks for you.",
  path: "/how-it-works",
});

const STEPS = [
  { t: "Choose your preferred cuisine and dishes." },
  { t: "Indicate the number of guests." },
  { t: "Select the date, time and cooking location." },
  { t: "Indicate any dietary requirements or special instructions." },
  { t: "Agree on the ingredients and shopping arrangements." },
  { t: "Receive a quotation and confirm your booking." },
  { t: "A professional chef arrives and prepares your meal." },
] as const;

export default function Page() {
  const showReady = siteConfig.confirmed.ready || siteConfig.showUnconfirmed;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Private chef at home",
          provider: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
          areaServed: siteConfig.serviceArea,
          description: "A professional chef cooks the meal you choose in your own kitchen. You pay for labour only; ingredients are at cost.",
        }}
      />
      <PageHero crumb="How it works" path="/how-it-works" title="How does it work?" lead="You relax. We do the cooking!" />

      <section aria-label="The seven steps" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-16">
        <ol className="border-b border-line">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid gap-4 border-t border-line py-10 md:py-12 lg:grid-cols-12 lg:gap-6">
              <Reveal className="contents">
                <p className="font-mono text-4xl text-ink-3 md:text-5xl lg:col-span-2" aria-hidden>
                  0{i + 1}
                </p>
                <h2 className="h3 text-[clamp(1.5rem,3vw,2.25rem)]! lg:col-span-9">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.t}
                </h2>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="who-shops-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-20">
        <div className="rounded-xl bg-paper-2 px-6 py-16 md:px-14 md:py-16">
          <Reveal>
            <p className="chapter">Who shops?</p>
            <h2 id="who-shops-h" className="h2 mt-5 max-w-[18ch]">
              How do we handle ingredients?
            </h2>
          </Reveal>
          <IngredientsPanel />
        </div>
      </section>

      {showReady && (
        <section aria-labelledby="ready-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-16">
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <p className="chapter">Before the day</p>
              <h2 id="ready-h" className="h2 mt-5">
                What you&rsquo;ll need to have ready.
              </h2>
              {!siteConfig.confirmed.ready && <p className="mt-4 font-mono text-xs text-saffron">[CLIENT TO CONFIRM]</p>}
            </div>
            <ul className="mt-10 lg:col-span-6 lg:col-start-7 lg:mt-0">
              {siteConfig.ready.map((r) => (
                <li key={r} className="border-t border-line py-5 text-lg last:border-b">
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <FinalCta />
    </>
  );
}
