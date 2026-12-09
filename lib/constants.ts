import { SERVICES } from "./services";

export const BOOKING_STATUSES = [
  "new",
  "menu_agreed",
  "shopping_list_sent",
  "chef_assigned",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const STATUS_LABEL: Record<BookingStatus, string> = {
  new: "New",
  menu_agreed: "Menu agreed",
  shopping_list_sent: "Shopping list sent",
  chef_assigned: "Chef assigned",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const SPECIALITIES = [
  "swahili_coastal",
  "african",
  "indian",
  "asian",
  "continental",
  "baking",
  "other",
] as const;
export type Speciality = (typeof SPECIALITIES)[number];

export const SPECIALITY_LABEL: Record<Speciality, string> = {
  swahili_coastal: "Swahili & Coastal",
  african: "African",
  indian: "Indian",
  asian: "Asian",
  continental: "Continental",
  baking: "Baking",
  other: "Other",
};

export const PAYMENT_METHODS = ["cash", "mpesa_manual", "bank", "mpesa_stk"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Cash",
  mpesa_manual: "M-Pesa (manual)",
  bank: "Bank",
  mpesa_stk: "M-Pesa STK",
};

export const SHOPPING_MODES = ["we_shop", "client_shops"] as const;
export type ShoppingMode = (typeof SHOPPING_MODES)[number];

/** Cuisine chips on the booking form (Part 7.7, step 1). */
export const CRAVINGS = [
  "Biriani",
  "Pilau",
  "Mahamri & Mbaazi",
  "Seafood",
  "Coastal specialities",
  "Traditional African",
  "Indian",
  "Asian",
  "Continental",
  "Something else",
] as const;

/** Occasion select, from the seven services. `slug` is what /services links with (?occasion=<slug>). */
export const OCCASION_OPTIONS = SERVICES.map((x) => ({ slug: x.slug, label: x.label }));

export const OCCASIONS = OCCASION_OPTIONS.map((o) => o.label);

/** 30-minute slots from 7:00 am to 9:00 pm, as the label customers and admins read. */
export const TIME_SLOTS: string[] = Array.from({ length: 29 }, (_, i) => {
  const mins = 7 * 60 + i * 30;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
});

export const MAX_GUESTS = 50;
