import { PageHero } from "@/components/site/page-hero";
import { Cost } from "@/components/site/sections/cost";
import { FinalCta } from "@/components/site/sections/final-cta";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "How Much Does It Cost? | Call a Chef",
  description: "Every booking is different. You receive a clear quotation for approval before your booking is confirmed.",
  path: "/pricing",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="Cost" path="/pricing" title={<>How much does it <em>cost</em>?</>} lead="Every booking is different. You will receive a quotation for approval before your booking is confirmed." />
      <Cost standalone />
      <FinalCta />
    </>
  );
}
