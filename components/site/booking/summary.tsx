import { BellMark } from "@/components/brand/logo";
import { formatDate } from "@/lib/utils";

export type SummaryValues = {
  cravings?: string[];
  eventDate?: string;
  eventTime?: string;
  guests?: number;
  area?: string;
  occasion?: string;
  dietary?: string;
  shoppingMode?: "we_shop" | "client_shops" | "discuss";
};

const SHOPPING: Record<"we_shop" | "client_shops" | "discuss", string> = {
  we_shop: "Call a Chef organises the shopping",
  client_shops: "You provide the ingredients",
  discuss: "To be discussed with our team",
};

/** The "Your request" receipt. Fills in as the person answers; never invents a price. */
export function Summary({ v, className = "", compact = false }: { v: SummaryValues; className?: string; compact?: boolean }) {
  const guests = v.guests ? (v.guests > 50 ? "50+" : String(v.guests)) : undefined;
  const rows: [string, string | undefined][] = [
    ["Cuisine", v.cravings?.length ? v.cravings.join(", ") : undefined],
    ["Date", v.eventDate ? formatDate(v.eventDate) : undefined],
    ["Time", v.eventTime || undefined],
    ["Guests", guests],
    ["Area", v.area?.trim() || undefined],
    ["Occasion", v.occasion || undefined],
    ["Dietary", v.dietary?.trim() || undefined],
    ["Ingredients", v.shoppingMode ? SHOPPING[v.shoppingMode] : undefined],
  ];
  return (
    <div className={`rounded-xl border border-line bg-card font-mono text-sm text-ink ${compact ? "p-5" : "p-6"} ${className}`}>
      <div className="flex items-center gap-3">
        <BellMark className="size-5" />
        <p className="tracking-[0.14em]">YOUR REQUEST</p>
      </div>
      <hr className={`${compact ? "my-3" : "my-5"} border-line`} />
      <dl className={compact ? "space-y-1.5" : "space-y-3"}>
        {rows.map(([k, val]) => (
          <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3">
            <dt className="text-ink-2">{k}</dt>
            <dd className={val ? "text-right" : "text-right text-ink-2"}>{val ?? "—"}</dd>
          </div>
        ))}
      </dl>
      <hr className={`${compact ? "my-3" : "my-5"} border-line`} />
      <div className="flex justify-between gap-4 font-medium">
        <span>YOU PAY FOR</span>
        <span>THE COOKING</span>
      </div>
      <p className={`${compact ? "mt-2" : "mt-4"} text-xs leading-relaxed text-ink-2`}>You will receive a quotation for approval before your booking is confirmed.</p>
    </div>
  );
}
