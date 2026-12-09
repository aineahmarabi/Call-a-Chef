import Link from "next/link";
import { DishPhoto } from "@/components/site/dish-photo";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Our Cuisine — Coastal, Swahili, African, Indian, Asian & Continental | Call a Chef",
  description: "Authentic Coastal and Swahili cooking is our signature, alongside Kenyan and African, Indian, Asian and continental cuisine, cooked in your home.",
  path: "/cuisine",
});

type Category = {
  id: string;
  label: string;
  title: string;
  body: string;
  dishes: string[];
  photos: { file: string; alt: string; craving: string }[];
};

const CATEGORIES: Category[] = [
  {
    id: "coastal",
    label: "Our signature",
    title: "Coastal & Swahili",
    body: "Authentic, traditional, cooked with care.",
    dishes: ["Fragrant biriani", "Perfectly seasoned pilau", "Soft, delicious mahamri", "Traditional mbaazi", "Fresh seafood", "Coconut-infused delicacies"],
    photos: [
      { file: "12.jpg", alt: "Chicken biryani in a brass dish with fried onions and lemon", craving: "Biriani" },
      { file: "02.jpg", alt: "Spiced rice with roast chicken in a decorated wooden bowl", craving: "Pilau" },
      { file: "09.jpg", alt: "Sweet golden dumplings with grated coconut in a clay bowl", craving: "Mahamri" },
      { file: "04.jpg", alt: "Whole grilled fish with a spiced sauce", craving: "Seafood" },
    ],
  },
  {
    id: "african",
    label: "Kenya & the continent",
    title: "Kenyan & African",
    body: "Hearty classics, cooked the way you remember them.",
    dishes: ["Nyama choma", "Mishkaki", "Ugali with sukuma wiki", "Githeri", "Matoke"],
    photos: [{ file: "10.jpg", alt: "Grilled meat skewers on a white plate", craving: "Traditional African" }],
  },
  {
    id: "indian",
    label: "Slow curries, fragrant rice",
    title: "Indian",
    body: "Rich curries and warm breads, spiced to your taste.",
    dishes: ["Butter chicken", "Chicken curry", "Samosas", "Dal", "Naan and rice"],
    photos: [
      { file: "11.jpg", alt: "Butter chicken in a brass bowl with naan", craving: "Indian" },
      { file: "03.jpg", alt: "Chicken curry with white rice and naan", craving: "Indian" },
    ],
  },
  {
    id: "asian",
    label: "Fresh and fragrant",
    title: "Asian",
    body: "Noodles and stir-fries, served hot.",
    dishes: ["Stir-fried noodles", "Fried rice", "Coconut curries", "Dumplings", "Stir-fried vegetables"],
    photos: [],
  },
  {
    id: "continental",
    label: "Comfort, done properly",
    title: "Continental & international",
    body: "Comforting classics, done properly.",
    dishes: ["Roast chicken", "Pasta", "Grilled steak and vegetables", "Baked fish", "Fresh salads"],
    photos: [],
  },
];

export default function Page() {
  return (
    <>
      <PageHero crumb="Cuisine" path="/cuisine" title={<>Food you crave, <em>cooked</em> properly.</>} lead="Coastal and Swahili is our signature. Our world does not end at the Coast!" />

      {CATEGORIES.map((c, i) => (
        <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`} className="mx-auto max-w-300 scroll-mt-28 border-t border-line px-6 py-14 md:px-10 md:py-20 first-of-type:border-t-0">
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            <Reveal className="lg:col-span-5">
              <p className="chapter">0{i + 1} · {c.label}</p>
              <h2 id={`${c.id}-h`} className="h2 mt-5 max-w-[14ch]">{c.title}</h2>
              <p className="lead mt-6">{c.body}</p>
              <ul className="mt-8 flex flex-wrap gap-2">
                {c.dishes.map((d) => (
                  <li key={d} className="chip">{d}</li>
                ))}
              </ul>
              <Link href={`/book-a-chef?craving=${encodeURIComponent(c.photos[0]?.craving ?? c.title)}`} className="link-draw mt-8 inline-block font-medium">
                Book a Chef for {c.title} →
              </Link>
            </Reveal>
            {c.photos.length > 0 && (
              <ul className={`mt-10 grid gap-4 lg:col-span-6 lg:col-start-7 lg:mt-0 ${c.photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {c.photos.map((p) => (
                  <li key={p.file}>
                    <Reveal>
                      <DishPhoto file={p.file} alt={p.alt} ratio={c.photos.length > 1 ? "aspect-[4/5]" : "aspect-[4/3]"} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" />
                    </Reveal>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}

      <section aria-labelledby="custom-h" className="mx-auto max-w-300 px-6 pb-24 md:px-10 md:pb-24">
        <div className="rounded-xl bg-paper-2 px-6 py-16 text-center md:px-14 md:py-16">
          <h2 id="custom-h" className="h2 mx-auto max-w-[18ch]">Have something particular in mind?</h2>
          <p className="lead mx-auto mt-6">Tell us. We will do our best to make it happen.</p>
          <Link href="/book-a-chef" className="btn mt-10">
            Book a Chef <span aria-hidden className="arrow">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
