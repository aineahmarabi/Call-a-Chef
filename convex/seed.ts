import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { refreshTotals } from "./helpers";
import { addDays, nairobiDateOf } from "../lib/dates";
import { TIME_SLOTS } from "../lib/constants";

/**
 * Demo data. Every name, number and amount here is FAKE.
 *
 *   npx convex run seed:run                   (refuses if bookings already exist)
 *   npx convex run seed:run '{"reset":true}'  (deletes demo/test data first and prints what it deletes)
 *   npx convex run seed:run '{"clear":true}'  (deletes demo/test data and seeds nothing: start with an empty database)
 *
 * SAFETY: refuses to run unless the deployment has ALLOW_SEED=true. Set it on a DEV deployment only:
 *   npx convex env set ALLOW_SEED true
 * Never set it on production. Admin accounts (users, adminInvites) are never deleted; settings are reset.
 */
const RESETTABLE = ["bookingDishes", "shoppingItems", "labourLines", "payments", "expenses", "activity", "chefUnavailability", "bookings", "customers", "chefs", "dishes", "enquiries", "rateLimits"] as const;

/** Small deterministic generator so every seed run looks the same. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const FIRST = ["Wanjiku", "Otieno", "Achieng", "Kamau", "Njeri", "Mwangi", "Akinyi", "Kiprono", "Chebet", "Mutua", "Wairimu", "Odhiambo", "Naserian", "Barasa", "Wafula", "Atieno", "Kariuki", "Zawadi", "Juma", "Amani", "Halima", "Ochieng", "Wangari", "Kibet", "Nyambura", "Omondi", "Faith", "Brian", "Grace", "Peter", "Mercy", "Daniel", "Lucy", "Samuel", "Esther"];
const LAST = ["Mwangi", "Otieno", "Kamau", "Njoroge", "Abdi", "Mohamed", "Waweru", "Kimani", "Ouma", "Rotich", "Karanja", "Mutiso", "Said", "Onyango", "Kilonzo"];
const AREAS = ["Kilimani", "Lavington", "Karen", "Westlands", "Runda", "Kileleshwa", "Parklands", "Langata", "Muthaiga", "South B", "Syokimau", "Ruaka"];
const CHEFS = [
  { name: "Amina Hassan", sp: ["swahili_coastal", "african"] },
  { name: "Joseph Mutua", sp: ["continental", "baking"] },
  { name: "Priya Shah", sp: ["indian", "asian"] },
  { name: "Grace Wambui", sp: ["african", "continental"] },
  { name: "Salim Bakari", sp: ["swahili_coastal", "indian"] },
  { name: "Daniel Kiplagat", sp: ["african", "baking"] },
  { name: "Faith Nduta", sp: ["continental", "asian"] },
  { name: "Omar Abdalla", sp: ["swahili_coastal"] },
] as const;
type Cuisine = "swahili_coastal" | "indian" | "african" | "continental" | "asian" | "baking";
const DISHES: { name: string; cuisine: Cuisine; chip: string; ing: [string, number, string][] }[] = [
  { name: "Chicken Biriani", cuisine: "swahili_coastal", chip: "Biriani", ing: [["Basmati rice", 0.15, "kg"], ["Chicken", 0.2, "kg"], ["Onions", 0.1, "kg"], ["Biriani masala", 5, "g"], ["Yoghurt", 30, "ml"]] },
  { name: "Beef Pilau", cuisine: "swahili_coastal", chip: "Pilau", ing: [["Pishori rice", 0.12, "kg"], ["Beef", 0.18, "kg"], ["Pilau masala", 4, "g"], ["Onions", 0.08, "kg"]] },
  { name: "Mahamri", cuisine: "swahili_coastal", chip: "Mahamri & Mbaazi", ing: [["Flour", 0.1, "kg"], ["Coconut milk", 40, "ml"], ["Cardamom", 1, "g"]] },
  { name: "Mbaazi (pigeon peas)", cuisine: "swahili_coastal", chip: "Mahamri & Mbaazi", ing: [["Pigeon peas", 0.08, "kg"], ["Coconut milk", 60, "ml"]] },
  { name: "Grilled Tilapia in Coconut", cuisine: "swahili_coastal", chip: "Seafood", ing: [["Tilapia", 0.3, "kg"], ["Coconut milk", 80, "ml"]] },
  { name: "Prawn Curry", cuisine: "swahili_coastal", chip: "Seafood", ing: [["Prawns", 0.2, "kg"], ["Coconut milk", 70, "ml"], ["Tomatoes", 0.1, "kg"]] },
  { name: "Butter Chicken", cuisine: "indian", chip: "Indian", ing: [["Chicken", 0.2, "kg"], ["Cream", 40, "ml"], ["Tomatoes", 0.1, "kg"]] },
  { name: "Paneer Tikka", cuisine: "indian", chip: "Indian", ing: [["Paneer", 0.12, "kg"], ["Yoghurt", 40, "ml"]] },
  { name: "Nyama Choma Platter", cuisine: "african", chip: "Traditional African", ing: [["Goat meat", 0.25, "kg"], ["Kachumbari", 0.1, "kg"]] },
  { name: "Pan-seared Chicken", cuisine: "continental", chip: "Continental", ing: [["Chicken breast", 0.2, "kg"], ["Potatoes", 0.2, "kg"], ["Cream", 30, "ml"]] },
  { name: "Stir-fried Noodles", cuisine: "asian", chip: "Asian", ing: [["Noodles", 0.1, "kg"], ["Vegetables", 0.15, "kg"], ["Soy sauce", 20, "ml"]] },
  { name: "Banana Bread", cuisine: "baking", chip: "Something else", ing: [["Bananas", 0.2, "kg"], ["Flour", 0.1, "kg"], ["Butter", 0.05, "kg"]] },
];
const ENQUIRIES = [
  ["Njeri Kamau", "Do you cook for office lunches of about 15 people?", "Pilau"],
  ["Brian Otieno", "Can the chef come on a Sunday morning for mahamri?", "Mahamri & Mbaazi"],
  ["Halima Said", "We have a guest who is vegetarian. Can you plan around that?", ""],
  ["Peter Mwangi", "What areas outside Nairobi do you cover?", ""],
  ["Wairimu Njoroge", "Looking for a birthday dinner for my mother, around 12 guests.", "Biriani"],
  ["Samuel Rotich", "Do you provide the cookware or should we have our own?", ""],
] as const;

export const run = internalMutation({
  args: { reset: v.optional(v.boolean()), clear: v.optional(v.boolean()) },
  handler: async (ctx, { reset, clear }) => {
    if (process.env.ALLOW_SEED !== "true") {
      throw new Error("Refusing to seed: ALLOW_SEED is not 'true' on this deployment. This guard exists so production data can never be wiped. Set it only on a dev deployment.");
    }
    if (clear) {
      for (const table of RESETTABLE) {
        const rows = await ctx.db.query(table).collect();
        console.log(`seed clear: deleting ${rows.length} row(s) from ${table}`);
        for (const r of rows) await ctx.db.delete(r._id);
      }
      return "Cleared all demo/test data. Admin accounts and settings are untouched.";
    }
    if (reset) {
      for (const table of RESETTABLE) {
        const rows = await ctx.db.query(table).collect();
        console.log(`seed reset: deleting ${rows.length} row(s) from ${table}`);
        for (const r of rows) await ctx.db.delete(r._id);
      }
      const old = await ctx.db.query("settings").collect();
      console.log(`seed reset: deleting ${old.length} settings row(s) (re-created below)`);
      for (const r of old) await ctx.db.delete(r._id);
    }
    if ((await ctx.db.query("bookings").first()) !== null) {
      return 'Skipped: bookings already exist (pass {"reset":true} to wipe demo data first).';
    }
    const rand = rng(20260101);
    const pick = <T,>(a: readonly T[]): T => a[Math.floor(rand() * a.length)];
    const now = Date.now();
    const today = nairobiDateOf(now);

    // Chefs (the last one inactive).
    const chefIds: Id<"chefs">[] = [];
    for (const [i, c] of CHEFS.entries()) {
      chefIds.push(await ctx.db.insert("chefs", { name: c.name, phone: `+254700${200000 + i}`, specialities: [...c.sp], active: i < 7, notes: "Demo record" }));
    }
    // Catalogue.
    for (const d of DISHES) {
      await ctx.db.insert("dishes", { name: d.name, cuisine: d.cuisine, defaultIngredients: d.ing.map(([name, qtyPerServing, unit]) => ({ name, qtyPerServing, unit })) });
    }
    // Customers.
    const custIds: Id<"customers">[] = [];
    for (let i = 0; i < 35; i++) {
      custIds.push(
        await ctx.db.insert("customers", {
          name: `${FIRST[i % FIRST.length]} ${pick(LAST)}`,
          phone: `+254700${100000 + i}`,
          whatsapp: i % 4 !== 0,
          email: i % 3 === 0 ? `demo${i + 1}@example.com` : undefined,
          area: pick(AREAS),
          notes: "Demo record",
          createdAt: now - Math.floor(rand() * 120) * 86_400_000,
        }),
      );
    }
    // Enquiries (two read, one archived).
    for (const [i, [name, message, craving]] of ENQUIRIES.entries()) {
      await ctx.db.insert("enquiries", { name, phone: `+254700${300000 + i}`, message, craving: craving || undefined, status: i < 3 ? "unread" : i === 5 ? "archived" : "read", createdAt: now - i * 7_200_000 - 1_800_000 });
    }
    const settingsId = await ctx.db.insert("settings", {
      key: "singleton",
      businessName: "Call a Chef",
      whatsappNumber: "",
      serviceArea: "Nairobi & environs",
      currency: "KES",
      pdfHeader: "Call a Chef — Your Cravings. Our Chefs. Your Home.",
      bookingCounter: 0,
    });

    // 60 bookings: -90..+21 days, every status, 4 today.
    const offsets: number[] = [0, 0, 0, 0];
    while (offsets.length < 60) offsets.push(Math.round(-90 + rand() * 111));
    offsets.sort((a, b) => a - b);
    let n = 0;
    for (const off of offsets) {
      n++;
      const eventDate = addDays(today, off);
      const dish = pick(DISHES);
      const cust = custIds[Math.floor(rand() * custIds.length)];
      const guests = Math.max(2, Math.round(2 + rand() * 14));
      const mode = rand() < 0.6 ? "we_shop" : "client_shops";
      let status: "new" | "menu_agreed" | "shopping_list_sent" | "chef_assigned" | "completed" | "cancelled";
      if (off < 0) status = rand() < 0.12 ? "cancelled" : "completed";
      else if (off === 0) status = n % 2 === 0 ? "chef_assigned" : "shopping_list_sent";
      else if (off <= 4) status = pick(["chef_assigned", "shopping_list_sent", "menu_agreed"] as const);
      else status = pick(["new", "menu_agreed", "menu_agreed", "new"] as const);
      const chefId = status === "chef_assigned" || status === "completed" || (status === "cancelled" && rand() < 0.4) ? chefIds[Math.floor(rand() * 7)] : undefined;
      const created = Math.min(now - 600_000 * (n % 7), new Date(`${eventDate}T09:00:00+03:00`).getTime() - (3 + Math.floor(rand() * 10)) * 86_400_000);
      const ym = nairobiDateOf(created);
      const ref = `CAC-${ym.slice(2, 4)}${ym.slice(5, 7)}-${String(n).padStart(4, "0")}`;
      const bookingId = await ctx.db.insert("bookings", {
        ref,
        customerId: cust,
        status,
        eventDate,
        eventTime: pick(TIME_SLOTS.slice(6, 22)),
        area: pick(AREAS),
        addressNotes: "Demo address notes",
        guests,
        occasion: rand() < 0.4 ? pick(["Birthday celebration", "Family get-together", "Private dinner", "Anniversary dinner"]) : undefined,
        cravings: [dish.chip],
        shoppingMode: mode,
        chefId,
        source: pick(["web", "web", "web", "whatsapp", "phone"] as const),
        internalNotes: "Demo booking",
        createdAt: created,
        updatedAt: created,
      });
      await ctx.db.insert("activity", { bookingId, type: "created", message: "Booking created (demo)", actor: "seed", at: created });
      if (status !== "new") {
        await ctx.db.insert("bookingDishes", { bookingId, name: dish.name, servings: guests });
        if (rand() < 0.4) {
          const second = pick(DISHES);
          if (second.name !== dish.name) await ctx.db.insert("bookingDishes", { bookingId, name: second.name, servings: guests });
        }
      }
      if (status !== "new" && status !== "cancelled") {
        await ctx.db.insert("labourLines", { bookingId, description: "Chef labour (demo)", qty: 1, unitPrice: Math.round((3500 + guests * 250) / 100) * 100 });
      }
      if (mode === "we_shop" && (status === "shopping_list_sent" || status === "chef_assigned" || status === "completed")) {
        const done = status === "completed";
        await ctx.db.insert("shoppingItems", { bookingId, name: dish.ing[0][0], qty: Math.round(dish.ing[0][1] * guests * 10) / 10, unit: dish.ing[0][2], estCost: 600 + guests * 40, actualCost: done ? 640 + guests * 40 : undefined, purchased: done });
        await ctx.db.insert("shoppingItems", { bookingId, name: dish.ing[1]?.[0] ?? "Spices", qty: Math.round((dish.ing[1]?.[1] ?? 1) * guests * 10) / 10, unit: dish.ing[1]?.[2] ?? "g", estCost: 900, actualCost: done ? 870 : undefined, purchased: done });
        if (done) await ctx.db.insert("expenses", { bookingId, description: "Market shopping (demo)", amount: 1510 + guests * 80, spentAt: created + 86_400_000 });
      }
      if (status === "completed" || status === "chef_assigned") {
        const lines = await ctx.db.query("labourLines").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect();
        const due = lines.reduce((t, l) => t + l.qty * l.unitPrice, 0);
        const paidAt = new Date(`${eventDate}T14:00:00+03:00`).getTime();
        const r = rand();
        if (status === "completed" && r < 0.72) await ctx.db.insert("payments", { bookingId, kind: "labour", method: pick(["mpesa_manual", "cash", "bank"] as const), amount: due, reference: `DEMO${1000 + n}`, paidAt });
        else if (status === "completed" && r < 0.88) await ctx.db.insert("payments", { bookingId, kind: "labour", method: "mpesa_manual", amount: Math.round(due / 2 / 100) * 100, reference: `DEMO${1000 + n}`, paidAt });
        else if (status === "chef_assigned" && r < 0.5) await ctx.db.insert("payments", { bookingId, kind: "labour", method: "mpesa_manual", amount: Math.round(due / 2 / 100) * 100, reference: `DEMO${1000 + n}`, paidAt: Math.min(now - 3_600_000, paidAt) });
        if (status === "completed" && mode === "we_shop" && rand() < 0.65) {
          const spent = (await ctx.db.query("expenses").withIndex("by_booking", (q) => q.eq("bookingId", bookingId)).collect()).reduce((t, e) => t + e.amount, 0);
          if (spent > 0) await ctx.db.insert("payments", { bookingId, kind: "ingredient_reimbursement", method: "cash", amount: spent, paidAt });
        }
      }
      await refreshTotals(ctx, bookingId);
    }
    await ctx.db.patch(settingsId, { bookingCounter: n });
    return `Seeded demo data (all fake): ${CHEFS.length} chefs, 35 customers, ${n} bookings, ${DISHES.length} dishes, ${ENQUIRIES.length} enquiries.`;
  },
});
