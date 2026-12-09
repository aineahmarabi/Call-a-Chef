import { ogImage } from "@/lib/og";

export const alt = "Contact Call a Chef";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("Let's plan your meal.", "meal", "mahamri.jpg");
}
