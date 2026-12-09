import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export const statusV = v.union(
  v.literal("new"),
  v.literal("pending_confirmation"),
  v.literal("quotation_sent"),
  v.literal("confirmed"),
  v.literal("completed"),
  v.literal("cancelled"),
);

export const specialityV = v.union(
  v.literal("swahili_coastal"),
  v.literal("african"),
  v.literal("indian"),
  v.literal("asian"),
  v.literal("continental"),
  v.literal("baking"),
  v.literal("other"),
);

export const shoppingModeV = v.union(v.literal("we_shop"), v.literal("client_shops"), v.literal("discuss"));

export const paymentMethodV = v.union(
  v.literal("cash"),
  v.literal("mpesa_manual"),
  v.literal("bank"),
  v.literal("mpesa_stk"),
);

export const paymentKindV = v.union(v.literal("labour"), v.literal("ingredient_reimbursement"));

export default defineSchema({
  ...authTables,
  // Override users to add the single admin role.
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    role: v.optional(v.literal("admin")),
  })
    .index("email", ["email"])
    .index("phone", ["phone"])
    .index("by_role", ["role"]),

  /** The single admin passcode (hash only) and its lockout counter. See convex/passcode.ts. */
  passcode: defineTable({
    hash: v.string(),
    salt: v.string(),
    fails: v.number(),
    lockedUntil: v.number(),
    userId: v.id("users"),
  }),


  customers: defineTable({
    name: v.string(),
    phone: v.string(), // E.164
    whatsapp: v.boolean(),
    email: v.optional(v.string()),
    area: v.optional(v.string()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_phone", ["phone"]),

  chefs: defineTable({
    name: v.string(),
    phone: v.string(),
    photoStorageId: v.optional(v.id("_storage")),
    specialities: v.array(specialityV),
    active: v.boolean(),
    notes: v.optional(v.string()),
    // Public profile (shown on /chefs only when showOnSite is true and the chef is active).
    showOnSite: v.optional(v.boolean()),
    experience: v.optional(v.string()),
    expertise: v.optional(v.string()), // comma-separated
    credentials: v.optional(v.string()), // one per line
    signatureDishes: v.optional(v.string()), // comma-separated
    languages: v.optional(v.string()), // comma-separated
    availability: v.optional(v.string()),
  }).index("by_active", ["active"]),

  /** Customer testimonials. Shown on the site only when consent is recorded AND showOnSite is on. */
  testimonials: defineTable({
    name: v.string(),
    quote: v.string(),
    context: v.optional(v.string()),
    photoStorageId: v.optional(v.id("_storage")),
    consent: v.boolean(),
    showOnSite: v.boolean(),
    createdAt: v.number(),
  }),

  /** Extra gallery photos uploaded from the admin (the built-in photos live in lib/gallery.ts). */
  galleryPhotos: defineTable({
    storageId: v.id("_storage"),
    dish: v.string(),
    cuisine: v.string(),
    occasion: v.optional(v.string()),
    alt: v.string(),
    showOnSite: v.boolean(),
    createdAt: v.number(),
  }),

  chefUnavailability: defineTable({
    chefId: v.id("chefs"),
    date: v.string(), // YYYY-MM-DD
    reason: v.optional(v.string()),
  })
    .index("by_chef", ["chefId"])
    .index("by_chef_date", ["chefId", "date"]),

  bookings: defineTable({
    ref: v.string(),
    customerId: v.id("customers"),
    status: statusV,
    eventDate: v.string(), // YYYY-MM-DD, Africa/Nairobi
    eventTime: v.string(),
    area: v.string(),
    addressNotes: v.string(),
    guests: v.number(),
    occasion: v.optional(v.string()),
    dietary: v.optional(v.string()),
    cravings: v.array(v.string()),
    cravingNotes: v.optional(v.string()),
    shoppingMode: shoppingModeV,
    chefId: v.optional(v.id("chefs")),
    source: v.union(v.literal("web"), v.literal("whatsapp"), v.literal("phone"), v.literal("admin")),
    customerNotes: v.optional(v.string()),
    internalNotes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    // Denormalised money totals (integer KES), kept in step by refreshTotals() after every labour/payment/expense change.
    // Optional only so rows written before they existed still validate; readers treat a missing value as 0.
    labourDue: v.optional(v.number()),
    labourPaid: v.optional(v.number()),
    labourOutstanding: v.optional(v.number()),
    ingredientsSpent: v.optional(v.number()),
    ingredientsReimb: v.optional(v.number()),
    ingredientsOutstanding: v.optional(v.number()),
  })
    .index("by_ref", ["ref"])
    .index("by_createdAt", ["createdAt"])
    .index("by_labourOutstanding", ["labourOutstanding"])
    .index("by_ingredientsOutstanding", ["ingredientsOutstanding"])
    .index("by_status", ["status"])
    .index("by_eventDate", ["eventDate"])
    .index("by_customer", ["customerId"])
    .index("by_chef", ["chefId"])
    .index("by_chef_date", ["chefId", "eventDate"]),

  bookingDishes: defineTable({
    bookingId: v.id("bookings"),
    name: v.string(),
    servings: v.number(),
    notes: v.optional(v.string()),
  }).index("by_booking", ["bookingId"]),

  shoppingItems: defineTable({
    bookingId: v.id("bookings"),
    name: v.string(),
    qty: v.number(),
    unit: v.string(),
    estCost: v.optional(v.number()),
    actualCost: v.optional(v.number()),
    purchased: v.boolean(),
  }).index("by_booking", ["bookingId"]),

  labourLines: defineTable({
    bookingId: v.id("bookings"),
    description: v.string(),
    qty: v.number(),
    unitPrice: v.number(),
  }).index("by_booking", ["bookingId"]),

  payments: defineTable({
    bookingId: v.id("bookings"),
    kind: paymentKindV,
    method: paymentMethodV,
    amount: v.number(),
    reference: v.optional(v.string()),
    paidAt: v.number(),
  })
    .index("by_booking", ["bookingId"])
    .index("by_paidAt", ["paidAt"]),

  expenses: defineTable({
    bookingId: v.id("bookings"),
    description: v.string(),
    amount: v.number(),
    receiptStorageId: v.optional(v.id("_storage")),
    spentAt: v.number(),
  }).index("by_booking", ["bookingId"]),

  activity: defineTable({
    bookingId: v.id("bookings"),
    type: v.string(),
    message: v.string(),
    actor: v.string(),
    at: v.number(),
  }).index("by_booking", ["bookingId"]),

  dishes: defineTable({
    name: v.string(),
    cuisine: specialityV,
    defaultIngredients: v.array(
      v.object({ name: v.string(), qtyPerServing: v.number(), unit: v.string() }),
    ),
    // Website: a dish marked "featured" appears in the home page strip.
    photoStorageId: v.optional(v.id("_storage")),
    alt: v.optional(v.string()),
    featured: v.optional(v.boolean()),
  }),

  settings: defineTable({
    key: v.literal("singleton"),
    businessName: v.string(),
    whatsappNumber: v.string(), // E.164, or "" when not set (the site then hides every WhatsApp link)
    // Public contact details and social links. Empty or missing = hidden on the website.
    phone: v.optional(v.string()),
    email: v.optional(v.string()),
    instagram: v.optional(v.string()),
    facebook: v.optional(v.string()),
    tiktok: v.optional(v.string()),
    x: v.optional(v.string()),
    youtube: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    serviceArea: v.string(),
    currency: v.string(),
    pdfHeader: v.string(),
    templateCustomer: v.optional(v.string()),
    templateChef: v.optional(v.string()),
    bookingCounter: v.number(),
  }).index("by_key", ["key"]),

  enquiries: defineTable({
    name: v.string(),
    phone: v.string(), // E.164
    message: v.string(),
    craving: v.optional(v.string()),
    status: v.union(v.literal("unread"), v.literal("read"), v.literal("archived")),
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  rateLimits: defineTable({
    key: v.string(),
    count: v.number(),
    windowStart: v.number(),
  }).index("by_key", ["key"]),
});
