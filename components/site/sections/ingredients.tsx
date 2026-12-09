import { INGREDIENTS } from "@/lib/content";
import { CheckIcon } from "../icons";

/** The two ingredient arrangements, side by side. Used on the home page and /how-it-works. */
export function IngredientOptions() {
  return (
    <div className="mt-10">
      <p className="max-w-[56ch] text-lg text-ink-2">{INGREDIENTS.intro}</p>
      <p className="mt-4 font-medium">{INGREDIENTS.lead}</p>
      <ul className="mt-8 grid gap-6 lg:grid-cols-2">
        {INGREDIENTS.options.map((o) => (
          <li key={o.label} className="rounded-xl bg-card p-6 md:p-8">
            <p className="chapter">{o.label}</p>
            <h3 className="mt-3 text-[1.75rem] font-semibold leading-tight">{o.title}</h3>
            <p className="mt-4 flex items-start gap-3 text-ink-2"><CheckIcon className="mt-1.5 size-4 shrink-0 text-ink" />{o.text}</p>
            {"more" in o && o.more && <p className="mt-3 flex items-start gap-3 text-ink-2"><CheckIcon className="mt-1.5 size-4 shrink-0 text-ink" />{o.more}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-10 text-lg text-ink">{INGREDIENTS.closing}</p>
    </div>
  );
}
