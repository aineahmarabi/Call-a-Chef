import { ogImage } from "@/lib/og";

export const alt = "Call a Chef: you crave it, we cook it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage("You crave it. We cook it.", "cook", "biriani.jpg");
}
