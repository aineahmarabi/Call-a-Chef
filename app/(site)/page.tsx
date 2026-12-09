import type { Metadata } from "next";
import { JsonLd } from "@/components/site/json-ld";
import { Hero } from "@/components/site/hero";
import { Welcome } from "@/components/site/sections/welcome";
import { HowItWorks } from "@/components/site/sections/how-it-works";
import { CuisinesPreview } from "@/components/site/sections/cuisines-preview";
import { DishStrip } from "@/components/site/sections/dish-strip";
import { ServicesPreview } from "@/components/site/sections/services-preview";
import { Experiences } from "@/components/site/sections/experiences";
import { BuildMenu } from "@/components/site/sections/build-menu";
import { IngredientsSection } from "@/components/site/sections/ingredients-section";
import { ChefsPreview } from "@/components/site/sections/chefs-preview";
import { WhyChoose } from "@/components/site/sections/why-choose";
import { Cost } from "@/components/site/sections/cost";
import { Testimonials } from "@/components/site/sections/testimonials";
import { WhatsAppCta } from "@/components/site/sections/whatsapp-cta";
import { Corporate } from "@/components/site/sections/corporate";
import { Gift } from "@/components/site/sections/gift";
import { FinalCta } from "@/components/site/sections/final-cta";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Call a Chef — Your Cravings. Our Chefs. Your Home. | Nairobi",
  description:
    "Professional chefs who cook freshly prepared meals at your home, office or chosen venue. Swahili, Kenyan, Indian, Asian and Continental cuisines. You crave it. We cook it.",
  alternates: { canonical: "/" },
};

export default function Home() {
  // JSON-LD: verified fields only. No ratings, reviews, hours, address, counts, or phone numbers.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${siteConfig.url}/#org`, name: siteConfig.name, url: siteConfig.url, logo: `${siteConfig.url}/icon.svg`, slogan: siteConfig.tagline },
      {
        "@type": "LocalBusiness",
        "@id": `${siteConfig.url}/#business`,
        name: siteConfig.name,
        url: siteConfig.url,
        image: `${siteConfig.url}/icon.svg`,
        description: "A personalised culinary service connecting customers with professional chefs who prepare meals at homes, offices and other agreed venues.",
        areaServed: siteConfig.serviceArea,
        servesCuisine: ["Swahili", "Coastal", "Kenyan", "African", "Indian", "Asian", "Continental"],
        parentOrganization: { "@id": `${siteConfig.url}/#org` },
      },
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero />
      <Welcome />
      <HowItWorks />
      <CuisinesPreview />
      <DishStrip />
      <ServicesPreview />
      <Experiences />
      <BuildMenu />
      <IngredientsSection />
      <ChefsPreview />
      <WhyChoose />
      <Cost />
      <Testimonials />
      <WhatsAppCta />
      <Corporate />
      <Gift />
      <FinalCta />
    </>
  );
}
