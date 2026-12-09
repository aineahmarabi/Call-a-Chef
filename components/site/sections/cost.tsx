import Link from "next/link";
import { COST } from "@/lib/content";
import { CheckIcon } from "../icons";
import { Reveal } from "../reveal";

/** How much does it cost. No prices are shown until management approves the commercial rates. */
export function Cost({ standalone = false }: { standalone?: boolean }) {
  return (
    <section aria-labelledby="cost-h" className={standalone ? "mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16" : "bg-card"}>
      <div className={standalone ? "" : "mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20"}>
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-6">
            {!standalone && (
              <>
                <p className="chapter">How much does it cost?</p>
                <h2 id="cost-h" className="h2 mt-5 max-w-[16ch]">{COST.heading}</h2>
              </>
            )}
            {standalone && <h2 id="cost-h" className="h2 max-w-[16ch]">{COST.heading}</h2>}
            <div className="mt-6 space-y-3 text-lg text-ink-2">
              <p className="font-medium text-ink">{COST.intro[0]}</p>
              <p>{COST.intro[1]}</p>
            </div>
            <Link href="/book-a-chef" className="btn mt-10">
              Request a quotation <span aria-hidden className="arrow">→</span>
            </Link>
          </Reveal>
          <Reveal className="mt-12 lg:col-span-5 lg:col-start-8 lg:mt-2">
            <p className="font-medium">{COST.lead}</p>
            <ul className="mt-4">
              {COST.items.map((x) => (
                <li key={x} className="flex items-start gap-3 border-t border-line py-4 last:border-b">
                  <CheckIcon className="mt-1.5 size-4 shrink-0" />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-ink">{COST.closing}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
