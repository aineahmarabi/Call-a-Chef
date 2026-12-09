import { Suspense } from "react";
import { connection } from "next/server";
import { api } from "@/convex/_generated/api";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { TESTIMONIALS } from "@/lib/content";
import { Reveal } from "../reveal";

async function List() {
  await connection();
  const items = await intakeClient().query(api.content.testimonialsPublic, { secret: intakeSecret() }).catch(() => []);
  return (
    <section aria-labelledby="reviews-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <Reveal>
        <p className="chapter">Customer testimonials</p>
        <h2 id="reviews-h" className="h2 mt-5 max-w-[18ch]">{TESTIMONIALS.heading}</h2>
        <p className="lead mt-6 max-w-[56ch]">{TESTIMONIALS.intro}</p>
      </Reveal>
      {items.length ? (
        <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => (
            <li key={t.id} className="rounded-xl bg-card p-6 md:p-8">
              {t.photoUrl && (
                <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.photoUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                </div>
              )}
              <blockquote className="text-lg">&ldquo;{t.quote}&rdquo;</blockquote>
              <p className="mt-5 font-medium">{t.name}</p>
              {t.context && <p className="text-ink-2">{t.context}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <Reveal className="mt-10 border-t border-line pt-8">
          <p className="max-w-[28ch] text-[1.5rem] leading-snug md:text-[1.875rem]">&ldquo;{TESTIMONIALS.placeholder}&rdquo;</p>
        </Reveal>
      )}
    </section>
  );
}

/** Only testimonials the customer consented to (set in the admin). Until there are some, the client's holding line shows. */
export function Testimonials() {
  return (
    <Suspense fallback={null}>
      <List />
    </Suspense>
  );
}
