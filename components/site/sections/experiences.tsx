import Link from "next/link";
import { EXPERIENCE } from "@/lib/content";
import { DishPhoto } from "../dish-photo";
import { Reveal } from "../reveal";

function bookHref(p: { occasion: string; craving: string }) {
  const q = new URLSearchParams();
  if (p.occasion) q.set("occasion", p.occasion);
  if (p.craving) q.set("craving", p.craving);
  const s = q.toString();
  return `/book-a-chef${s ? `?${s}` : ""}`;
}

/** The five experiences. `headingLevel` lets the dedicated page own the h1. */
export function Experiences({ standalone = false }: { standalone?: boolean }) {
  return (
    <section aria-labelledby="exp-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      {!standalone && (
        <Reveal>
          <p className="chapter">The Call a Chef experience</p>
          <h2 id="exp-h" className="h2 mt-5 max-w-[20ch]">{EXPERIENCE.heading}</h2>
          <p className="lead mt-6 max-w-[56ch]">{EXPERIENCE.intro}</p>
        </Reveal>
      )}
      {standalone && <h2 id="exp-h" className="sr-only">The five experiences</h2>}
      <ul className={`${standalone ? "" : "mt-12"} grid gap-6 md:grid-cols-2 lg:grid-cols-3`}>
        {EXPERIENCE.packages.map((p, i) => (
          <li key={p.title} className="flex">
            <Reveal className="flex w-full">
              <div className="flex w-full flex-col rounded-xl bg-card p-6 md:p-8">
                <DishPhoto file={p.photo} alt={p.alt} ratio="aspect-[3/2]" sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="mb-6" />
                <p className="chapter">Package {i + 1}</p>
                <h3 className="mt-3 text-[1.75rem] font-semibold leading-tight">{p.title}</h3>
                <div className="mt-4 space-y-3 text-ink-2">
                  {p.text.map((t) => (<p key={t}>{t}</p>))}
                </div>
                <Link href={bookHref(p)} className="link-draw mt-auto inline-block self-start pt-6 font-medium text-ink">Book this experience →</Link>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
      <Reveal className="mt-10">
        <p className="max-w-[60ch] text-ink-2"><strong className="font-semibold text-ink">Important note: </strong>{EXPERIENCE.note}</p>
        <Link href="/book-a-chef" className="btn mt-8">
          Customise your experience <span aria-hidden className="arrow">→</span>
        </Link>
      </Reveal>
    </section>
  );
}
