import Link from "next/link";
import type { ReactNode } from "react";
import { breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "./json-ld";

/** Every subpage starts here: breadcrumb, H1 (Instrument Serif), lead. Layouts below the hero differ per page. */
export function PageHero({ crumb, path, title, lead, children }: { crumb: string; path: string; title: ReactNode; lead: string; children?: ReactNode }) {
  return (
    <header className="mx-auto max-w-300 px-6 pt-24 md:px-10 md:pt-28">
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: crumb, path }])} />
      <nav aria-label="Breadcrumb" className="text-[0.9375rem] text-ink-2">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="link-draw">Home</Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page">{crumb}</li>
        </ol>
      </nav>
      <h1 className="h1 mt-6 max-w-[16ch] text-[clamp(3rem,6.2vw,5rem)]!">{title}</h1>
      <p className="lead mt-6 max-w-[56ch]">{lead}</p>
      {children}
    </header>
  );
}
