import { formatDate, formatKES } from "./utils";
import { SPECIALITY_LABEL, type Speciality } from "./constants";

export type ShareData = {
  ref: string;
  customerName: string;
  eventDate: string;
  eventTime: string;
  area: string;
  addressNotes?: string;
  guests: number;
  dietary?: string;
  shoppingMode: "we_shop" | "client_shops" | "discuss";
  dishes: { name: string; servings: number }[];
  shopping: { name: string; qty: number; unit: string; estCost?: number }[];
  labourTotal: number;
  notes?: string;
};

/** Customer-facing: menu, shopping list and labour. Ingredients shown separately. */
export function customerShareText(d: ShareData): string {
  const dishes = d.dishes.length
    ? d.dishes.map((x, i) => `${i + 1}. ${x.name} (serves ${x.servings})`).join("\n")
    : "Menu to be confirmed";
  const list = d.shopping.length
    ? d.shopping
        .map((s) => `• ${s.name} — ${s.qty} ${s.unit}${s.estCost ? ` (~${formatKES(s.estCost)})` : ""}`)
        .join("\n")
    : "Shopping list coming shortly";
  const est = d.shopping.reduce((t, s) => t + (s.estCost ?? 0), 0);
  return [
    `Hi ${d.customerName}, here are the details for your Call a Chef booking ${d.ref}.`,
    "",
    `Date: ${formatDate(d.eventDate)}, ${d.eventTime}`,
    `Guests: ${d.guests}`,
    "",
    "MENU",
    dishes,
    "",
    d.shoppingMode === "we_shop" ? "SHOPPING LIST (we shop, you reimburse)" : d.shoppingMode === "discuss" ? "SHOPPING LIST (to be agreed)" : "SHOPPING LIST (you shop)",
    list,
    est ? `Estimated ingredients: ${formatKES(est)} (paid separately, no mark-up)` : "",
    "",
    `Chef labour: ${formatKES(d.labourTotal)}`,
    "Ingredients are separate from labour.",
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
}

/** Chef-facing job sheet. */
export function chefJobText(d: ShareData): string {
  return [
    `New job: ${d.ref}`,
    `Date: ${formatDate(d.eventDate)}, ${d.eventTime}`,
    `Where: ${d.area}${d.addressNotes ? ` — ${d.addressNotes}` : ""}`,
    `Guests: ${d.guests}`,
    ...(d.dietary ? [`Dietary / allergies: ${d.dietary}`] : []),
    `Groceries: ${d.shoppingMode === "we_shop" ? "we shop" : d.shoppingMode === "discuss" ? "to be discussed" : "client shops"}`,
    "",
    "Menu:",
    ...d.dishes.map((x) => `• ${x.name} (serves ${x.servings})`),
    d.notes ? `\nNotes: ${d.notes}` : "",
  ]
    .filter((l) => l !== "")
    .join("\n");
}

export function specialityList(s: Speciality[]): string {
  return s.map((x) => SPECIALITY_LABEL[x]).join(", ");
}

/** Fill `{placeholders}` in a custom template from Settings. */
export function renderTemplate(template: string, d: ShareData): string {
  const map: Record<string, string> = {
    name: d.customerName,
    ref: d.ref,
    date: formatDate(d.eventDate),
    time: d.eventTime,
    guests: String(d.guests),
    area: d.area,
    address: d.addressNotes ?? "",
    menu: d.dishes.map((x) => `• ${x.name} (serves ${x.servings})`).join("\n"),
    shopping: d.shopping.map((s) => `• ${s.name} — ${s.qty} ${s.unit}`).join("\n"),
    labour: formatKES(d.labourTotal),
    notes: d.notes ?? "",
  };
  return template.replace(/\{(\w+)\}/g, (m, k: string) => map[k] ?? m);
}
