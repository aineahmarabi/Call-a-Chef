import Link from "next/link";
import { DishPhoto } from "@/components/site/dish-photo";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { pageMeta } from "@/lib/seo";
import { CUISINES } from "@/lib/content";

export const metadata = pageMeta({
  title: "Our Cuisine — Coastal, Swahili, African, Indian, Asian & Continental | Call a Chef",
  description: "Authentic Coastal and Swahili cooking is our signature, alongside Kenyan and African, Indian, Asian and continental cuisine, cooked in your home.",
  path: "/cuisine",
});

type Photo = { file: string; alt: string };

/** Photos stay as they were; the words come from the client's copy in lib/content.ts. */
const PHOTOS: Record<string, Photo[]> = {
  coastal: [
    { file: "12.jpg", alt: "Chicken biryani in a brass dish with fried onions and lemon" },
    { file: "02.jpg", alt: "Spiced rice with roast chicken in a decorated wooden bowl" },
    { file: "09.jpg", alt: "Sweet golden dumplings with grated coconut in a clay bowl" },
    { file: "04.jpg", alt: "Whole grilled fish with a spiced sauce" },
  ],
  african: [
    { file: "10.jpg", alt: "Grilled meat skewers on a white plate" },
    { file: "17.jpg", alt: "Ugali with sukuma wiki and beef stew on an enamel plate" },
    { file: "21.jpg", alt: "Mukimo with grilled nyama choma and kachumbari" },
  ],
  indian: [
    { file: "11.jpg", alt: "Butter chicken in a brass bowl with naan" },
    { file: "03.jpg", alt: "Chicken curry with white rice and naan" },
  ],
  asian: [
    { file: "16.jpg", alt: "Stir-fried noodles with chicken and vegetables in a ceramic bowl" },
    { file: "19.jpg", alt: "Thai green curry with chicken and aubergine and a bowl of jasmine rice" },
  ],
  continental: [
    { file: "15.jpg", alt: "Sliced steak with roasted vegetables and mashed potato" },
    { file: "18.jpg", alt: "A square portion of baked beef lasagne on a white plate" },
    { file: "20.jpg", alt: "Whole grilled tilapia with lemon and a green salad" },
  ],
};

export default function Page() {
  return (
    <>
      <PageHero crumb="Cuisine" path="/cuisine" title={<>A world of flavours, prepared just for <em>you</em>.</>} lead={`${CUISINES.intro[0]} ${CUISINES.intro[1]}`} />

      {CUISINES.list.map((c) => {
        const photos = PHOTOS[c.id] ?? [];
        return (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`} className="mx-auto max-w-300 scroll-mt-28 border-t border-line px-6 py-14 md:px-10 md:py-20 first-of-type:border-t-0">
            <div className="lg:grid lg:grid-cols-12 lg:gap-6">
              <Reveal className="lg:col-span-5">
                <p className="chapter">{c.letter}</p>
                <h2 id={`${c.id}-h`} className="h2 mt-5 max-w-[16ch]">{c.title}</h2>
                <div className="mt-6 space-y-3 text-lg text-ink-2">
                  {c.body.map((t) => (<p key={t}>{t}</p>))}
                </div>
                <p className="mt-6 text-sm font-medium">Examples</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {c.dishes.map((d) => (
                    <li key={d} className="chip">{d}</li>
                  ))}
                </ul>
                <Link href={`/book-a-chef?craving=${encodeURIComponent(c.craving)}`} className="link-draw mt-8 inline-block font-medium">
                  Book a Chef for {c.short} →
                </Link>
              </Reveal>
              {photos.length > 0 && (
                <ul className={`mt-10 grid gap-4 lg:col-span-6 lg:col-start-7 lg:mt-0 ${photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {photos.map((p, i) => {
                    // An odd count leaves a gap in the two-column grid, so the first photo runs full width.
                    const wide = photos.length > 1 && photos.length % 2 === 1 && i === 0;
                    return (
                    <li key={p.file} className={wide ? "sm:col-span-2" : ""}>
                      <Reveal>
                        <DishPhoto file={p.file} alt={p.alt} ratio={wide ? "aspect-[3/2]" : photos.length > 1 ? "aspect-[4/5]" : "aspect-[4/3]"} sizes={wide ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"} />
                      </Reveal>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        );
      })}

      <section aria-labelledby="custom-h" className="mx-auto max-w-300 px-6 pb-24 md:px-10 md:pb-24">
        <div className="rounded-xl bg-paper-2 px-6 py-16 text-center md:px-14 md:py-16">
          <h2 id="custom-h" className="h2 mx-auto max-w-[20ch]">Have a favourite dish that is not listed?</h2>
          <p className="lead mx-auto mt-6">Tell us what you would love to eat. We will do our best to make it happen.</p>
          <Link href="/book-a-chef" className="btn mt-10">
            Book a Chef <span aria-hidden className="arrow">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
