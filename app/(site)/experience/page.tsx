import { PageHero } from "@/components/site/page-hero";
import { BuildMenu } from "@/components/site/sections/build-menu";
import { Experiences } from "@/components/site/sections/experiences";
import { FinalCta } from "@/components/site/sections/final-cta";
import { EXPERIENCE } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "The Call a Chef Experience — Your Table. Your Taste. | Call a Chef",
  description: "The Romantic Table, The Family Table, The Swahili Experience, The Celebration Table and The Executive Table: personalised culinary experiences designed around you.",
  path: "/experience",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="The experience" path="/experience" title={<>Your table. Your taste. Your <em>experience</em>.</>} lead={EXPERIENCE.intro} />
      <Experiences standalone />
      <BuildMenu />
      <FinalCta />
    </>
  );
}
