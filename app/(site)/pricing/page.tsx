import Link from "next/link";
import { Accordion } from "@/components/site/accordion";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { Receipt } from "@/components/site/sections/pricing";
import { faqs } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMeta({
  title: "Pricing — You Pay for the Chef, Not a Mark-up | Call a Chef",
  description: "We charge for labour only. The cost of ingredients is separate — met directly by you or reimbursed per the agreed shopping arrangement. No hidden food mark-ups.",
  path: "/pricing",
});

const EXPLAIN = [
  ["Chef's service fee", "Quoted for you", "What you pay us for."],
  ["Ingredients", "Separate", "Paid by you, or reimbursed."],
  ["Transport", "If applicable", "Its own line on your quote."],
  ["Additional staffing", "If applicable", "Quoted separately for bigger gatherings."],
  ["Food mark-up", "KES 0", "None. Ever."],
] as const;

export default function Page() {
  const pricing = faqs.filter((f) => f.group === "Pricing" && (f.confirmed || siteConfig.showUnconfirmed));
  const tag = (ok: boolean) => !ok && <p className="mt-3 font-mono text-xs text-saffron">[CLIENT TO CONFIRM]</p>;
  return (
    <>
      <PageHero crumb="Pricing" path="/pricing" title={<>We charge for labour <em>only!</em></>} lead="You pay us for the cooking. Ingredients are separate." />

      <section aria-label="Your receipt" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-6">
          <Receipt className="lg:col-span-5" />
          <dl className="lg:col-span-6 lg:col-start-7">
            {EXPLAIN.map(([k, v, d]) => (
              <div key={k} className="border-t border-line py-6 last:border-b">
                <dt className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold text-[1.75rem] leading-tight">{k}</span>
                  <span className="font-mono text-sm text-ink-2">{v}</span>
                </dt>
                <dd className="mt-2 max-w-[48ch] text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {(siteConfig.confirmed.quote || siteConfig.showUnconfirmed) && (
        <section aria-labelledby="quote-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-20">
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            <h2 id="quote-h" className="h2 lg:col-span-5">How your quote is worked out.</h2>
            <div className="mt-6 lg:col-span-6 lg:col-start-7 lg:mt-3">
              <p className="lead">{siteConfig.quoteNote}</p>
              {tag(siteConfig.confirmed.quote)}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="two-ways-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-16">
        <h2 id="two-ways-h" className="h2 max-w-[18ch]">How do we handle ingredients?</h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
          {[
            ["We shop for you", ["We prepare the shopping list", "We source and buy every ingredient", "You reimburse the cost — no mark-up"]],
            ["You shop yourself", ["We send a complete list with quantities", "You buy where you prefer", "Our chef arrives and cooks"]],
          ].map(([t, pts]) => (
            <div key={t as string} className="bg-paper p-8 md:p-12">
              <Reveal>
                <h3 className="font-semibold text-[2rem] leading-tight">{t as string}</h3>
                <ul className="mt-6 space-y-3 text-ink-2">
                  {(pts as string[]).map((p) => (
                    <li key={p} className="border-t border-line pt-3">{p}</li>
                  ))}
                </ul>
              </Reveal>
            </div>
          ))}
        </div>
        <p className="mt-8 text-[1.0625rem] text-ink-2">Either way, ingredients are always separate from our fee.</p>
      </section>

      {(siteConfig.confirmed.payments || siteConfig.showUnconfirmed) && (
        <section aria-labelledby="paying-h" className="mx-auto max-w-300 px-6 pb-24 md:px-10 md:pb-24">
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            <h2 id="paying-h" className="h2 lg:col-span-5">Paying us.</h2>
            <div className="mt-6 lg:col-span-6 lg:col-start-7 lg:mt-3">
              <ul>
                {siteConfig.paymentMethods.map((m) => (
                  <li key={m} className="border-t border-line py-4 text-lg last:border-b">{m}</li>
                ))}
              </ul>
              {tag(siteConfig.confirmed.payments)}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="pricing-faq-h" className="mx-auto max-w-300 px-6 pb-24 md:px-10 md:pb-24">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <h2 id="pricing-faq-h" className="h2 lg:col-span-5">Pricing questions.</h2>
          <div className="mt-10 lg:col-span-6 lg:col-start-7 lg:mt-0">
            <Accordion items={pricing} />
            <Link href="/faq" className="link-draw mt-8 inline-block font-medium">All questions →</Link>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
