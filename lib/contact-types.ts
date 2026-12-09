/** Public contact details, edited in Admin > Settings. An empty value means "not set": the site hides it. */
export type Contact = {
  whatsappNumber: string;
  phone: string;
  email: string;
  serviceArea: string;
  socials: { instagram: string; facebook: string; tiktok: string; linkedin: string; x: string; youtube: string };
};

export const EMPTY_CONTACT: Contact = {
  whatsappNumber: "",
  phone: "",
  email: "",
  serviceArea: "",
  socials: { facebook: "", instagram: "", tiktok: "", linkedin: "", x: "", youtube: "" },
};

export const SOCIAL_LABEL: Record<keyof Contact["socials"], string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
};

/** wa.me link for the business WhatsApp number, or null when no number is set. */
export function waHref(number: string, message: string): string | null {
  const digits = number.replace(/[^\d]/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

/** tel: link for the business phone, or null when none is set. */
export function telHref(number: string): string | null {
  const n = number.replace(/[^\d+]/g, "");
  return n ? `tel:${n}` : null;
}

/** Social links that have been filled in, in a fixed order. */
export function socialLinks(c: Contact): { name: string; url: string }[] {
  return (Object.keys(SOCIAL_LABEL) as (keyof Contact["socials"])[])
    .filter((k) => c.socials[k])
    .map((k) => ({ name: SOCIAL_LABEL[k], url: c.socials[k] }));
}
