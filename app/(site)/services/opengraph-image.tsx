import { ogImage } from "@/lib/og";

export const alt = "Our services";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("A professional chef, in your home.", "services", "table.jpg");
}
