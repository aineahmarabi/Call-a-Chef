import Link from "next/link";
import { BUILD_MENU } from "@/lib/content";
import { Reveal } from "../reveal";

export function BuildMenu() {
  return (
    <section aria-labelledby="menu-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
      <div className="rounded-xl bg-paper-2 px-6 py-14 md:px-14 md:py-16 lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-6">
          <p className="chapter">Build your own menu</p>
          <h2 id="menu-h" className="h2 mt-5 max-w-[14ch]">{BUILD_MENU.heading}</h2>
          <div className="mt-6 max-w-[48ch] space-y-4 text-lg text-ink-2">
            {BUILD_MENU.intro.map((p) => (<p key={p}>{p}</p>))}
          </div>
          <div className="mt-8 max-w-[48ch] space-y-1 text-lg">
            <p className="font-medium text-ink">{BUILD_MENU.closing[0]}</p>
            <p className="text-ink-2">{BUILD_MENU.closing[1]}</p>
          </div>
          <Link href="/book-a-chef" className="btn mt-10">
            Create your menu <span aria-hidden className="arrow">→</span>
          </Link>
        </Reveal>
        <Reveal className="mt-12 lg:col-span-5 lg:col-start-8 lg:mt-2">
          <p className="chapter">Choose your</p>
          <ul className="mt-4">
            {BUILD_MENU.choose.map((c) => (
              <li key={c} className="border-t border-line py-4 text-xl font-medium last:border-b">{c}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
