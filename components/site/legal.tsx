import type { ReactNode } from "react";
import { PageHero } from "./page-hero";

export type LegalSection = { id: string; h: string; body: ReactNode[] };

/** Long-form reading layout: 68ch measure, sticky table of contents on desktop. */
export function Legal({ crumb, path, title, updated, sections }: { crumb: string; path: string; title: string; updated: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero crumb={crumb} path={path} title={title} lead={`Last updated ${updated}.`} />
      <div className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20 lg:grid lg:grid-cols-12 lg:gap-6">
        <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block lg:sticky lg:top-32 lg:self-start">
          <p className="chapter">On this page</p>
          <ul className="mt-4 space-y-1">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="link-draw inline-block py-1 text-ink-2 hover:text-ink">{s.h}</a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-[68ch] space-y-14 lg:col-span-8 lg:col-start-5">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
              <h2 id={`${s.id}-h`} className="font-semibold text-[2rem] leading-tight tracking-[-0.01em]">{s.h}</h2>
              <div className="mt-4 space-y-4 text-lg text-ink-2 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
                {s.body.map((p, i) => (typeof p === "string" ? <p key={i}>{p}</p> : <div key={i}>{p}</div>))}
              </div>
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
