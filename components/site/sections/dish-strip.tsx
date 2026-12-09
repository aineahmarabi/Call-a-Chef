import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { api } from "@/convex/_generated/api";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { Reveal } from "../reveal";

async function Dishes() {
  await connection();
  const dishes = await intakeClient().query(api.dishes.featuredPublic, { secret: intakeSecret() }).catch(() => []);
  if (!dishes.length) return null;
  return (
    <section aria-labelledby="dishes-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-24">
      <Reveal>
        <h2 id="dishes-h" className="h2 max-w-[20ch]">
          From the Coast to <em>India</em>, cooked at home.
        </h2>
      </Reveal>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
        {dishes.map((d) => (
          <li key={d.id}>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.url} alt={d.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
            </div>
            <p className="mt-3 font-medium">{d.name}</p>
          </li>
        ))}
      </ul>
      <Link href="/cuisine" className="link-draw mt-10 inline-block font-medium">
        See our cuisine →
      </Link>
    </section>
  );
}

/** The home page strip. Dishes marked "Show on the home page" in Admin > Dishes. */
export function DishStrip() {
  return (
    <Suspense fallback={null}>
      <Dishes />
    </Suspense>
  );
}
