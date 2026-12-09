import Link from "next/link";
import { CUISINES } from "@/lib/content";
import { Reveal } from "../reveal";

/** Home: the five cuisines with a few examples each. The full lists live on /cuisine. */
export function CuisinesPreview() {
  return (
    <section aria-labelledby="cuisines-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <Reveal>
        <p className="chapter">Our signature cuisines</p>
        <h2 id="cuisines-h" className="h2 mt-5 max-w-[20ch]">{CUISINES.heading}</h2>
        <div className="mt-6 max-w-[56ch] space-y-4 text-lg text-ink-2">
          {CUISINES.intro.map((p) => (<p key={p}>{p}</p>))}
        </div>
      </Reveal>
      <ul className="mt-12 border-b border-line">
        {CUISINES.list.map((c) => (
          <li key={c.id} className="border-t border-line">
            <Link href={`/cuisine#${c.id}`} className="group grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6">
              <h3 className="text-[1.5rem] font-semibold leading-tight md:col-span-5">{c.title}</h3>
              <p className="text-lg text-ink-2 md:col-span-6">{c.dishes.slice(0, 4).join(", ")} and more</p>
              <span aria-hidden className="hidden text-ink-2 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink md:col-span-1 md:block md:text-right">→</span>
            </Link>
          </li>
        ))}
      </ul>
      <Reveal className="mt-10">
        <p className="max-w-[56ch] text-lg text-ink-2">{CUISINES.closing}</p>
        <Link href="/cuisine" className="btn mt-8">
          Explore menus <span aria-hidden className="arrow">→</span>
        </Link>
      </Reveal>
    </section>
  );
}
