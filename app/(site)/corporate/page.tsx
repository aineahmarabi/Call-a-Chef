import { PageHero } from "@/components/site/page-hero";
import { Corporate } from "@/components/site/sections/corporate";
import { FinalCta } from "@/components/site/sections/final-cta";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Corporate & Institutional Services | Call a Chef",
  description: "Professional culinary services for corporate offices, executive meetings, boardroom dining, diplomatic residences, workshops, conferences and visiting delegations.",
  path: "/corporate",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="Corporate" path="/corporate" title={<>Professional culinary services for business &amp; <em>beyond</em>.</>} lead="Call a Chef extends its personalised culinary services beyond the home." />
      <Corporate />
      <FinalCta />
    </>
  );
}
