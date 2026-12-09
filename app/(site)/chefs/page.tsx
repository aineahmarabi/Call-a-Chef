import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { api } from "@/convex/_generated/api";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { pageMeta } from "@/lib/seo";
import { CHEFS, WHATSAPP } from "@/lib/content";
import { getContact } from "@/lib/contact";
import { waHref } from "@/lib/contact-types";

export const metadata = pageMeta({
  title: "Meet Our Chefs — Talented Chefs, Exceptional Food | Call a Chef",
  description: "Every chef is screened. Every booking is managed. Every experience matters. Meet the culinary professionals behind Call a Chef.",
  path: "/chefs",
});

const SPECIALITIES = [
  ["Swahili & Coastal", "Our signature: biriani, pilau, mahamri, mbaazi, seafood and coconut-infused coastal dishes."],
  ["Kenyan & African", "Hearty classics from across Kenya and the continent."],
  ["Indian", "Slow curries, fragrant rice and fresh breads."],
  ["Asian", "Noodles, stir-fries and fresh flavours."],
  ["Continental & international", "Comforting plates, done properly."],
] as const;

/** Chefs marked "show on website" in the admin. Renders nothing until there is at least one. */
async function Profiles() {
  await connection();
  const chefs = await intakeClient().query(api.chefs.publicList, { secret: intakeSecret() }).catch(() => []);
  if (!chefs.length) return null;
  return (
    <section aria-label="Our chefs" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
      <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {chefs.map((c) => (
          <li key={c.id}>
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-paper-2">
                {c.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.photoUrl} alt={`${c.name}, chef`} loading="lazy" className="absolute inset-0 size-full object-cover" />
                )}
              </div>
              <h2 className="mt-5 font-semibold text-[1.75rem] leading-tight">{c.name}</h2>
              <p className="mt-1 text-ink-2">{c.specialities.join(" · ")}</p>
              {c.expertise.length > 0 && <p className="mt-4">{c.expertise.join(", ")}</p>}
              {c.experience && <p className="mt-2 text-ink-2">{c.experience}</p>}
              {c.signatureDishes.length > 0 && <p className="mt-2 text-ink-2"><span className="font-medium text-ink">Signature dishes: </span>{c.signatureDishes.join(", ")}</p>}
              {c.languages.length > 0 && <p className="mt-2 text-ink-2"><span className="font-medium text-ink">Languages: </span>{c.languages.join(", ")}</p>}
              {c.availability && <p className="mt-2 text-ink-2"><span className="font-medium text-ink">Availability: </span>{c.availability}</p>}
              {c.credentials.length > 0 && (
                <ul className="mt-3 list-disc pl-5 text-ink-2">
                  {c.credentials.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Page() {
  const wa = waHref((await getContact()).whatsappNumber, WHATSAPP.message);
  return (
    <>
      <PageHero crumb="Our chefs" path="/chefs" title={<>Talented chefs. Exceptional food. <em>Memorable experiences.</em></>} lead={CHEFS.body[0]} />

      <Suspense fallback={null}>
        <Profiles />
      </Suspense>

      <section aria-labelledby="spec-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
        <div className="max-w-[60ch] space-y-4 text-lg text-ink-2">
          {CHEFS.body.slice(1).map((t) => (<p key={t}>{t}</p>))}
          <p className="font-medium text-ink">{CHEFS.commitment}</p>
        </div>
        <p className="chapter mt-16">Specialist chefs</p>
        <h2 id="spec-h" className="h2 mt-5 max-w-[18ch]">A chef for every cuisine.</h2>
        <ul className="mt-10 border-b border-line">
          {SPECIALITIES.map(([t, d]) => (
            <li key={t} className="grid gap-2 border-t border-line py-6 md:grid-cols-12 md:gap-6">
              <h3 className="text-[1.5rem] font-semibold leading-tight md:col-span-5">{t}</h3>
              <p className="text-lg text-ink-2 md:col-span-7">{d}</p>
            </li>
          ))}
        </ul>
        {wa && (
          <p className="lead mt-10 max-w-[56ch]">
            Want to know who will cook for you?{" "}
            <a className="link-draw font-medium text-ink" href={wa} target="_blank" rel="noopener noreferrer">
              Chat with us on WhatsApp
            </a>
            .
          </p>
        )}
        <Link href="/book-a-chef" className="btn mt-10">
          Find your chef <span aria-hidden className="arrow">→</span>
        </Link>
      </section>

      <FinalCta />
    </>
  );
}
