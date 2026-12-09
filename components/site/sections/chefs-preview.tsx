import Link from "next/link";
import { CHEFS } from "@/lib/content";
import { Reveal } from "../reveal";

export function ChefsPreview() {
  return (
    <section aria-labelledby="chefs-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-6">
          <p className="chapter">Meet our chefs</p>
          <h2 id="chefs-h" className="h2 mt-5 max-w-[18ch]">{CHEFS.heading}</h2>
        </Reveal>
        <Reveal className="mt-8 space-y-4 text-lg text-ink-2 lg:col-span-5 lg:col-start-8 lg:mt-2">
          <p className="font-medium text-ink">{CHEFS.body[0]}</p>
          {CHEFS.body.slice(1).map((p) => (<p key={p}>{p}</p>))}
          <p className="border-t border-line pt-4 font-medium text-ink">{CHEFS.commitment}</p>
          <Link href="/chefs" className="btn mt-4">
            Find your chef <span aria-hidden className="arrow">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
