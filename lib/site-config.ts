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
  serviceArea: "Nairobi and surrounding areas",
  // Business hours. Hidden until set.
  hours: null as string | null,
  // Footer credit. Leave `url` empty until the link is known: the credit then shows without a link.
  credit: { name: "Marabi Made It", url: "https://marabimadeit.co.ke" as string },
  // The live address. Set NEXT_PUBLIC_SITE_URL to change it (for example when a custom domain is connected).
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://call-a-chef.vercel.app",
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

/** Public navigation. `main` links also sit in the desktop header; the mobile menu lists them all. */
export const navLinks = [
  { href: "/about", label: "About us", main: false },
  { href: "/services", label: "Services", main: true },
  { href: "/cuisine", label: "Cuisines", main: true },
  { href: "/chefs", label: "Our chefs", main: true },
  { href: "/experience", label: "The experience", main: true },
  { href: "/how-it-works", label: "How it works", main: true },
  { href: "/gallery", label: "Gallery", main: false },
  { href: "/pricing", label: "Cost", main: false },
  { href: "/faq", label: "FAQ", main: false },
  { href: "/contact", label: "Contact us", main: false },
] as const;

/** Footer quick links, in the client's order. */
export const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/services", label: "Our services" },
  { href: "/cuisine", label: "Our cuisines" },
  { href: "/chefs", label: "Meet our chefs" },
  { href: "/experience", label: "The Call a Chef experience" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "Frequently asked questions" },
  { href: "/book-a-chef", label: "Book a chef" },
  { href: "/contact", label: "Contact us" },
] as const;

export const siteOrigin = siteConfig.url.replace(/\/$/, "");
