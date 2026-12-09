import Link from "next/link";
import { BellMark } from "@/components/brand/logo";
import { InView, Reveal } from "../reveal";

const LINES = ["Chef's service fee, ingredients, and any transport or extra staffing are always shown separately.", "No hidden food mark-ups.", "No compulsory ingredient purchases through us."];

const ROWS = [
  ["Chef's service fee", "Quoted for you", ""],
  ["Ingredients", "Separate", ""],
  ["Transport / extra staff", "If applicable", ""],
  ["Food mark-up", "KES 0", "text-saffron"],
] as const;
const ROW_DELAY = ["delay-[200ms]", "delay-[300ms]", "delay-[400ms]", "delay-[500ms]", "delay-[600ms]", "delay-[700ms]", "delay-[800ms]"];

/** The signature receipt. Rows print in once. Reused on /pricing. */
export function Receipt({ className = "" }: { className?: string }) {
  return (
    <InView className={className}>
      <div className="receipt-shadow mx-auto w-full max-w-[380px] rounded-[4px] bg-paper p-8 font-mono text-sm text-ink lg:rotate-[-1.5deg]">
        <div className="print-row flex flex-col items-center gap-1.5 text-center">
          <BellMark className="size-6" />
          <p className="tracking-[0.14em]">CALL A CHEF</p>
        </div>
        <p className={`print-row mt-5 text-center tracking-[0.14em] ${ROW_DELAY[0]}`}>YOUR BOOKING</p>
        <hr className={`print-row my-5 border-ink/20 ${ROW_DELAY[0]}`} />
        <dl className="space-y-3">
          {ROWS.map(([k, v, tone], i) => (
            <div key={k} className={`print-row flex justify-between gap-4 ${ROW_DELAY[i + 1]}`}>
              <dt>{k}</dt>
              <dd className={`text-right ${tone}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <hr className={`print-row my-5 border-ink/20 ${ROW_DELAY[5]}`} />
        <div className={`print-row flex justify-between gap-4 font-medium ${ROW_DELAY[5]}`}>
          <span>YOU PAY FOR</span>
          <span>THE COOKING</span>
        </div>
        <p className={`print-row mt-6 text-center text-xs text-ink-2 ${ROW_DELAY[6]}`}>Thank you. Enjoy your meal.</p>
      </div>
    </InView>
  );
}

/** S7: the full-bleed ink section. Text left, the receipt right. */
export function Pricing() {
  return (
    <section aria-labelledby="pricing-h" className="bg-card">
      <div className="mx-auto grid max-w-300 gap-16 px-6 py-16 md:px-10 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="chapter">Our charges — simple and transparent</p>
            <h2 id="pricing-h" className="h2 mt-5">
              We charge for labour <em>only!</em>
            </h2>
            <p className="lead mt-6">
              You pay us for the professional cooking service. The cost of ingredients is separate and is either met directly by you or reimbursed according to the agreed shopping arrangement.
            </p>
            <ul className="mt-10 max-w-lg">
              {LINES.map((l) => (
                <li key={l} className="border-t border-line py-4 last:border-b">
                  {l}
                </li>
              ))}
            </ul>
            <Link href="/book-a-chef" className="btn mt-10">
              Get your quote <span aria-hidden className="arrow">→</span>
            </Link>
          </Reveal>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Receipt />
        </div>
      </div>
    </section>
  );
}
