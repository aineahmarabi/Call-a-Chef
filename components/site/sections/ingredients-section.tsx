import { Reveal } from "../reveal";
import { IngredientsPanel } from "./ingredients";

/** S4 of the spec's panel: the single paper-2 panel on the page. */
export function IngredientsSection() {
  return (
    <section aria-labelledby="ingredients-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-20">
      <div className="rounded-xl bg-paper-2 px-6 py-16 md:px-14 md:py-16">
        <Reveal>
          <p className="chapter">Flexibility and transparency</p>
          <h2 id="ingredients-h" className="h2 mt-5 max-w-[20ch]">
            How do we handle ingredients?
          </h2>
        </Reveal>
        <IngredientsPanel />
      </div>
    </section>
  );
}
