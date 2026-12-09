import { PageHero } from "@/components/site/page-hero";
import { FinalCta } from "@/components/site/sections/final-cta";
import { Gift } from "@/components/site/sections/gift";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Gift a Culinary Experience | Call a Chef",
  description: "Give someone the gift of great food: a personalised dining experience prepared by a professional chef. Enquire about gift vouchers.",
  path: "/gift-vouchers",
});

export default function Page() {
  return (
    <>
      <PageHero crumb="Gift vouchers" path="/gift-vouchers" title={<>Give someone the gift of great <em>food</em>.</>} lead="A thoughtful and memorable gift: a personalised dining experience prepared by a professional chef." />
      <Gift />
      <FinalCta />
    </>
  );
}
