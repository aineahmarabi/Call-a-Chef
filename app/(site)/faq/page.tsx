import Link from "next/link";
import { Accordion } from "@/components/site/accordion";
import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { faqs, type Faq } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { getContact } from "@/lib/contact";
import { waHref } from "@/lib/contact-types";

export const metadata = pageMeta({
  title: "Frequently Asked Questions | Call a Chef",
  description: "Answers about booking a chef, ingredients, pricing, menus and what happens on the day.",
  path: "/faq",
});

const GROUPS: Faq["group"][] = ["Booking", "Ingredients", "Pricing", "On the day"];

export default async function Page() {
  const wa = waHref((await getContact()).whatsappNumber, "Hi Call a Chef, I have a question.");
  // Unconfirmed answers are hidden in production, and never go into the structured data.
  const visible = faqs.filter((f) => f.confirmed || siteConfig.showUnconfirmed);
  const groups = GROUPS.map((g) => ({ g, items: visible.filter((f) => f.group === g) })).filter((x) => x.items.length);
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.filter((f) => f.confirmed).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <PageHero crumb="FAQ" path="/faq" title={<>Questions, <em>answered</em>.</>} lead="Everything people ask before they book. If yours isn't here, message us on WhatsApp." />
      <section aria-label="Questions" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <nav aria-label="Question groups" className="hidden lg:col-span-3 lg:block lg:sticky lg:top-32 lg:self-start">
            <ul className="space-y-1">
              {groups.map(({ g }) => (
                <li key={g}>
                  <a href={`#${g.toLowerCase().replace(/\s/g, "-")}`} className="link-draw inline-block py-1 text-ink-2 hover:text-ink">{g}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-20 lg:col-span-8 lg:col-start-5">
            {groups.map(({ g, items }) => (
              <div key={g} id={g.toLowerCase().replace(/\s/g, "-")} className="scroll-mt-28">
                <h2 className="chapter mb-6">{g}</h2>
                <Accordion items={items} />
              </div>
            ))}
          </div>
        </div>
        <p className="mt-24 border-t border-line pt-10 text-xl">
          Still have a question?{" "}
          {wa && (
            <>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="link-draw font-medium">WhatsApp us →</a>
              <span className="sr-only"> or </span>
            </>
          )}
          <Link href="/contact" className={`link-draw font-medium ${wa ? "ml-6" : ""}`}>Contact page →</Link>
        </p>
      </section>
    </>
  );
}
