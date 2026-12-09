import type { Metadata } from "next";
import { JsonLd } from "@/components/site/json-ld";
import { Hero } from "@/components/site/hero";
import { DishStrip } from "@/components/site/sections/dish-strip";
import { WhyCall } from "@/components/site/sections/why-call";
import { HowItWorks } from "@/components/site/sections/how-it-works";
import { IngredientsSection } from "@/components/site/sections/ingredients-section";
import { Pricing } from "@/components/site/sections/pricing";
import { ServicesPreview } from "@/components/site/sections/services-preview";
import { Testimonials } from "@/components/site/sections/testimonials";
import { FinalCta } from "@/components/site/sections/final-cta";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Call a Chef — Your Cravings. Our Chefs. Your Home. | Nairobi",
  description:
    "An on-demand professional culinary service. Qualified chefs cook what you crave in your home, office or chosen venue. Coastal & Swahili speciality. Not food delivery.",
  alternates: { canonical: "/" },
};

export default function Home() {
  // JSON-LD: verified fields only. No ratings, reviews, hours, address, counts, or the placeholder phone.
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
        description: "On-demand professional culinary service that brings qualified chefs to customers' homes, offices and selected venues. Not food delivery. Labour-only pricing.",
        areaServed: siteConfig.serviceArea,
        servesCuisine: ["Swahili", "Coastal", "African", "Indian", "Asian", "Continental"],
        parentOrganization: { "@id": `${siteConfig.url}/#org` },
      },
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero />
      <WhyCall />
      <DishStrip />
      <ServicesPreview />
      <HowItWorks />
      <IngredientsSection />
      <Pricing />
      <Testimonials />
      <FinalCta />
    </>
  );
}
