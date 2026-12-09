"use client";

import { useState } from "react";
import { CravingForm } from "./craving-form";

const CHIPS = ["Biriani", "Pilau", "Mahamri & Mbaazi", "Seafood", "Something else"];

/** The craving field with its quick-pick chips. Used on the final CTA band and the 404. */
export function CravingBlock({ chips = true }: { chips?: boolean }) {
  const [value, setValue] = useState("");
  const [chip, setChip] = useState<string | null>(null);
  return (
    <>
      <CravingForm value={value} onChange={(v) => { setValue(v); setChip(null); }} />
      {chips && (
      <div role="group" aria-label="Quick picks" className="mt-4 flex flex-wrap justify-center gap-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={chip === c}
            className="chip"
            onClick={() => {
              const on = chip === c;
              setChip(on ? null : c);
              setValue(on || c === "Something else" ? "" : c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      )}
    </>
  );
}
