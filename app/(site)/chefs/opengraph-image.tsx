import { ogImage } from "@/lib/og";

export const alt = "Our chefs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("Professional chefs, in your kitchen.", "chefs", "kitchen.jpg");
}
