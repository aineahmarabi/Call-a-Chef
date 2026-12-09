import { ogImage } from "@/lib/og";

export const alt = "Pricing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("You pay for the chef. Not a mark-up.", "mark-up", "ingredients.jpg");
}
