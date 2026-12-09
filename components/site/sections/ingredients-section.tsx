import { INGREDIENTS } from "@/lib/content";
import { Reveal } from "../reveal";
import { IngredientOptions } from "./ingredients";

export function IngredientsSection() {
  return (
    <section aria-labelledby="ingredients-h" className="mx-auto max-w-300 px-6 py-12 md:px-10 md:py-16">
      <Reveal>
        <p className="chapter">Ingredients & shopping arrangements</p>
        <h2 id="ingredients-h" className="h2 mt-5 max-w-[20ch]">{INGREDIENTS.heading}</h2>
      </Reveal>
      <IngredientOptions />
    </section>
  );
}
