import { ogImage } from "@/lib/og";

export const alt = "How Call a Chef works";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("How Call a Chef works.", "works", "kitchen.jpg");
}
