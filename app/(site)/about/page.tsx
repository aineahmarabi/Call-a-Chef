import { PageHero } from "@/components/site/page-hero";
import { FinalCta } from "@/components/site/sections/final-cta";
import { Welcome } from "@/components/site/sections/welcome";
import { WhyChoose } from "@/components/site/sections/why-choose";
import { ChefsPreview } from "@/components/site/sections/chefs-preview";
import { pageMeta } from "@/lib/seo";
import { WELCOME } from "@/lib/content";

export const metadata = pageMeta({
  title: "About Us — Welcome to Call a Chef",
  description: "Call a Chef is a personalised culinary service designed to bring professional cooking directly to you.",
  path: "/about",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="About us" path="/about" title={<>Welcome to <em>Call a Chef</em>.</>} lead={WELCOME.body[0]} />
      <Welcome />
      <WhyChoose />
      <ChefsPreview />
      <FinalCta />
    </>
  );
}
