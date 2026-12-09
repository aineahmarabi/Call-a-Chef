/** The seven services from the client brief. `slug` is also what /book?occasion=<slug> reads. */
export const SERVICES = [
  { slug: "private-chef", title: "Private and personal chef services", label: "Private or personal chef", body: "Your own professional chef, cooking what you crave." },
  { slug: "family-meals", title: "Family meals and everyday home cooking", label: "Family meal or everyday home cooking", body: "Everyday meals, cooked at home so you don't have to." },
  { slug: "romantic-dinners", title: "Romantic dinners and private dining", label: "Romantic dinner or private dining", body: "An intimate dinner, planned with you, cooked in your kitchen." },
  { slug: "birthdays", title: "Birthday celebrations", label: "Birthday celebration", body: "The food your guest of honour loves, cooked fresh." },
  { slug: "small-parties", title: "Small parties and private gatherings", label: "Small party or private gathering", body: "A proper meal for your guests. No big caterer needed." },
  { slug: "corporate", title: "Corporate dining and office meals", label: "Corporate dining or office meal", body: "Team lunches and client dinners at your office or venue." },
  { slug: "special-experiences", title: "Special culinary experiences", label: "Special culinary experience", body: "Something particular in mind? Tell us." },
] as const;
