import Link from "next/link";
import { Accordion } from "@/components/site/accordion";
import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { FAQS, WHATSAPP } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { getContact } from "@/lib/contact";
import { waHref } from "@/lib/contact-types";

export const metadata = pageMeta({
  title: "Frequently Asked Questions | Call a Chef",
  description: "You ask. We answer: what Call a Chef is, menus, ingredients, gatherings, cuisines, booking in advance, payment, dietary needs and equipment.",
  path: "/faq",
});

export default async function Page() {
  const wa = waHref((await getContact()).whatsappNumber, WHATSAPP.message);
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <JsonLd data={ld} />
      <PageHero crumb="FAQ" path="/faq" title={<>You ask. We <em>answer</em>.</>} lead="Everything people ask before they book. If yours isn't here, get in touch." />
      <section aria-label="Questions" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
        <div className="max-w-3xl">
          <Accordion items={[...FAQS]} />
        </div>
        <p className="mt-16 border-t border-line pt-10 text-xl">
          Still have a question?{" "}
          {wa && (
            <>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="link-draw font-medium">Chat with us on WhatsApp →</a>
              <span className="sr-only"> or </span>
            </>
          )}
          <Link href="/contact" className={`link-draw font-medium ${wa ? "ml-6" : ""}`}>Contact us →</Link>
        </p>
      </section>
    </>
  );
}
