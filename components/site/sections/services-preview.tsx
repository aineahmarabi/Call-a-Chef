import Link from "next/link";
import { SERVICES } from "@/lib/services";
import { SERVICES_INTRO } from "@/lib/content";
import { Reveal } from "../reveal";

/** Home: the seven services as one linked list. */
export function ServicesPreview() {
  return (
    <section aria-labelledby="services-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-5">
          <p className="chapter">Our services</p>
          <h2 id="services-h" className="h2 mt-5 max-w-[16ch]">{SERVICES_INTRO.heading}</h2>
          <p className="lead mt-6">{SERVICES_INTRO.intro}</p>
          <Link href="/services" className="btn mt-8">
            Find a service for you <span aria-hidden className="arrow">→</span>
          </Link>
        </Reveal>
        <ul className="mt-10 lg:col-span-6 lg:col-start-7 lg:mt-0">
          {SERVICES.map((s) => (
            <li key={s.slug} className="border-t border-line last:border-b">
              <Link href={`/services#${s.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-4 text-lg font-medium">
                {s.title}
                <span aria-hidden className="text-ink-2 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
