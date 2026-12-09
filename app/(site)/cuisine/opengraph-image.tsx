import { ogImage } from "@/lib/og";

export const alt = "Our cuisine";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("Food you crave, cooked properly.", "cooked", "pilau.jpg");
}
