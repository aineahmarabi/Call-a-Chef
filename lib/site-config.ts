/**
 * Single source of truth for business details.
 * PLACEHOLDER values are marked — replace before launch.
 * Phone, WhatsApp, email and social links are NOT here: they are set in Admin > Settings (see lib/contact.ts).
 */
export const siteConfig = {
  name: "Call a Chef",
  tagline: "Your Cravings. Our Chefs. Your Home.",
  hook: "You crave it. We cook it.",
  promise: "Exceptional food should be an everyday pleasure, not an occasional luxury.",
  // [CLIENT TO CONFIRM] default text from the spec.
  serviceArea: "Nairobi and surrounding areas",
  // [CLIENT TO CONFIRM] business hours. Hidden in production until set.
  hours: null as string | null,
  // Footer credit. Leave `url` empty until the link is known: the credit then shows without a link.
  credit: { name: "Marabi Made It", url: "https://marabimadeit.co.ke" as string },
  // PLACEHOLDER: production URL for metadata / sitemap.
  // Set NEXT_PUBLIC_SITE_URL, or on Vercel the production address is picked up automatically.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // [CLIENT TO CONFIRM] FAQ answers stay hidden in production until their text is confirmed.
  showUnconfirmed: process.env.NODE_ENV !== "production",
  // [CLIENT TO CONFIRM] Sections below stay hidden in production until `confirmed` is true.
  confirmed: { ready: false, quote: false, payments: false },
  ready: [
    "Access to your kitchen at the agreed time",
    "Basic cookware and serving dishes",
    "The ingredients, if you chose to shop yourself",
  ],
  quoteNote:
    "Your quote covers the chef's labour for the meal you agree with us. We confirm it with you before anything is cooked, and it never includes a mark-up on food.",
  paymentMethods: ["M-Pesa", "Cash", "Bank transfer"],
  currency: "KES",
  timezone: "Africa/Nairobi",
  locale: "en-KE",
} as const;

/** Constant so the hero headline is A/B-ready. */
export const heroHeadline = "You crave it. We cook it.";

/** WhatsApp link to any number (a customer or chef in the admin). For the business number, use waHref from lib/contact-types. */
export function whatsappLink(message: string, number: string): string {
  const digits = number.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Public navigation, shared by the header, the mobile menu and the footer. */
export const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/cuisine", label: "Cuisine" },
  { href: "/chefs", label: "Our chefs" },
  { href: "/gallery", label: "Gallery" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
] as const;

export const siteOrigin = siteConfig.url.replace(/\/$/, "");
