"use client";

import { useState } from "react";
import Link from "next/link";
import { DishPhoto } from "@/components/site/dish-photo";
import { SERVICES } from "@/lib/services";
import type { GalleryItem } from "@/lib/gallery";

/** Gallery with filters by cuisine and (only when photos exist for it) by occasion. */
export function GalleryGrid({ items, cuisines }: { items: GalleryItem[]; cuisines: readonly string[] }) {
  const [cuisine, setCuisine] = useState("All");
  const [occasion, setOccasion] = useState("All");
  const occasions = SERVICES.filter((s) => items.some((i) => i.occasion === s.slug));
  const cuisineList = cuisines.filter((c) => items.some((i) => i.cuisine === c));
  const shown = items.filter((i) => (cuisine === "All" || i.cuisine === cuisine) && (occasion === "All" || i.occasion === occasion));

  const chip = (on: boolean) => `chip cursor-pointer ${on ? "bg-ink! text-paper!" : ""}`;
  return (
    <div>
      <div role="group" aria-label="Filter by cuisine" className="flex flex-wrap gap-2">
        {["All", ...cuisineList].map((c) => (
          <button key={c} type="button" aria-pressed={cuisine === c} onClick={() => setCuisine(c)} className={chip(cuisine === c)}>
            {c}
          </button>
        ))}
      </div>
      {occasions.length > 0 && (
        <div role="group" aria-label="Filter by occasion" className="mt-3 flex flex-wrap gap-2">
          {[{ slug: "All", title: "Any occasion" }, ...occasions].map((o) => (
            <button key={o.slug} type="button" aria-pressed={occasion === o.slug} onClick={() => setOccasion(o.slug)} className={chip(occasion === o.slug)}>
              {o.title}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <li key={g.file ?? g.url}>
            {g.url ? (
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
              </div>
            ) : (
              <DishPhoto file={g.file!} alt={g.alt} ratio="aspect-[4/5]" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" />
            )}
            <p className="mt-4 text-sm text-ink-2">{g.cuisine}</p>
            <p className="mt-1 text-xl font-medium">{g.dish}</p>
            <Link href={`/book-a-chef?craving=${encodeURIComponent(g.dish)}`} className="link-draw mt-2 inline-block font-medium">
              Request this →
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-10 text-ink-2">No photos here yet.</p>}
    </div>
  );
}
