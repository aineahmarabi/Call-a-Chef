import { Suspense } from "react";
import { connection } from "next/server";
import { api } from "@/convex/_generated/api";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { FinalCta } from "@/components/site/sections/final-cta";
import { Testimonials } from "@/components/site/sections/testimonials";
import { GALLERY, GALLERY_CUISINES } from "@/lib/gallery";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Gallery — Food You Can Crave | Call a Chef",
  description: "Biriani, pilau, mahamri, seafood, curries and more. Browse the food our chefs cook, by cuisine.",
  path: "/gallery",
});

async function Grid() {
  await connection();
  const uploaded = await intakeClient().query(api.content.galleryPublic, { secret: intakeSecret() }).catch(() => []);
  return <GalleryGrid items={[...uploaded, ...GALLERY]} cuisines={GALLERY_CUISINES} />;
}

export default function Page() {
  return (
    <>
      <PageHero crumb="Gallery" path="/gallery" title={<>See what you could <em>crave</em>.</>} lead="Browse by cuisine, then ask for the dish you like. Our chefs cook it fresh in your kitchen." />
      <section aria-label="Gallery" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
        <Suspense fallback={<GalleryGrid items={GALLERY} cuisines={GALLERY_CUISINES} />}>
          <Grid />
        </Suspense>
      </section>
      <Testimonials />
      <FinalCta />
    </>
  );
}
