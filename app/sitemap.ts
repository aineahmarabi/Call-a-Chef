import type { MetadataRoute } from "next";
import { statSync } from "node:fs";
import { join } from "node:path";
import { siteConfig } from "@/lib/site-config";

type Entry = { path: string; file: string; freq: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number };

const ENTRIES: Entry[] = [
  { path: "", file: "(site)/page.tsx", freq: "weekly", priority: 1 },
  { path: "/book-a-chef", file: "(site)/book-a-chef/page.tsx", freq: "monthly", priority: 0.9 },
  { path: "/how-it-works", file: "(site)/how-it-works/page.tsx", freq: "monthly", priority: 0.8 },
  { path: "/cuisine", file: "(site)/cuisine/page.tsx", freq: "monthly", priority: 0.8 },
  { path: "/pricing", file: "(site)/pricing/page.tsx", freq: "monthly", priority: 0.8 },
  { path: "/services", file: "(site)/services/page.tsx", freq: "monthly", priority: 0.8 },
  { path: "/chefs", file: "(site)/chefs/page.tsx", freq: "monthly", priority: 0.7 },
  { path: "/gallery", file: "(site)/gallery/page.tsx", freq: "monthly", priority: 0.7 },
  { path: "/about", file: "(site)/about/page.tsx", freq: "monthly", priority: 0.7 },
  { path: "/experience", file: "(site)/experience/page.tsx", freq: "monthly", priority: 0.7 },
  { path: "/corporate", file: "(site)/corporate/page.tsx", freq: "monthly", priority: 0.6 },
  { path: "/gift-vouchers", file: "(site)/gift-vouchers/page.tsx", freq: "monthly", priority: 0.5 },
  { path: "/faq", file: "(site)/faq/page.tsx", freq: "monthly", priority: 0.7 },
  { path: "/contact", file: "(site)/contact/page.tsx", freq: "monthly", priority: 0.6 },
  { path: "/privacy", file: "(site)/privacy/page.tsx", freq: "yearly", priority: 0.3 },
  { path: "/terms", file: "(site)/terms/page.tsx", freq: "yearly", priority: 0.3 },
];

/** lastModified is each page file's real modification time, read at build. */
function modified(file: string): Date | undefined {
  try {
    return statSync(join(process.cwd(), "app", file)).mtime;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return ENTRIES.map((e) => ({ url: `${siteConfig.url}${e.path}`, lastModified: modified(e.file), changeFrequency: e.freq, priority: e.priority }));
}
