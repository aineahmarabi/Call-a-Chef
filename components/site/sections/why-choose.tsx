import { WHY } from "@/lib/content";
import { Reveal } from "../reveal";

export function WhyChoose() {
  return (
    <section aria-labelledby="why-h" className="mx-auto max-w-300 px-6 py-16 md:px-10 md:py-20">
      <Reveal>
        <p className="chapter">Why Call a Chef?</p>
        <h2 id="why-h" className="h2 mt-5 max-w-[18ch]">{WHY.heading}</h2>
      </Reveal>
      <ol className="mt-12 grid gap-x-6 gap-y-0 md:grid-cols-2 lg:grid-cols-3">
        {WHY.list.map((w, i) => (
          <li key={w.title} className="border-t border-line py-6">
            <Reveal>
              <p className="chapter">0{i + 1}</p>
              <h3 className="mt-2 text-[1.5rem] font-semibold leading-tight">{w.title}</h3>
              <p className="mt-3 text-ink-2">{w.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <Reveal className="mt-10 border-t border-line pt-8">
        <p className="max-w-[40ch] text-[1.5rem] leading-snug md:text-[1.875rem]">{WHY.closing}</p>
      </Reveal>
    </section>
  );
}
