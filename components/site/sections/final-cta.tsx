import { CravingBlock } from "../craving-block";

/** S10: the same craving field, centred, with room to breathe. */
export function FinalCta() {
  return (
    <section aria-labelledby="final-h" className="mx-auto max-w-300 px-6 py-20 text-center md:px-10 md:py-28">
      <h2 id="final-h" className="h2 mx-auto max-w-[14ch] text-[clamp(2.75rem,6vw,4.5rem)]!">
        You crave it. <em>We cook it.</em>
      </h2>
      <p className="lead mx-auto mt-6 max-w-[40ch]">Because exceptional food should be an everyday pleasure, not an occasional luxury!</p>
      <div className="mx-auto mt-12 max-w-160 text-left">
        <CravingBlock chips={false} />
      </div>
    </section>
  );
}
