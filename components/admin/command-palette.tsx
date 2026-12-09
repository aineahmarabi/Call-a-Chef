"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { NAV } from "./nav";
import { toLocalDisplay } from "@/lib/phone";

/** ⌘K palette + global search (bookings, customers, chefs by name, phone or ref). */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const results = useQuery(api.reports.search, open && q.trim().length >= 2 ? { q } : "skip");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    onOpenChange(false);
    setQ("");
    router.push(href);
  };

  return (
    <Command.Dialog open={open} onOpenChange={onOpenChange} label="Command palette" shouldFilter={false} className="fixed left-1/2 top-[15dvh] z-[75] w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl admin a-card bg-card text-foreground shadow-2xl">
      <div className="flex items-center gap-2 border-b border-border px-4">
        <Search aria-hidden className="h-4 w-4 text-muted-foreground" />
        <Command.Input value={q} onValueChange={setQ} placeholder="Search bookings, customers, chefs, or jump to…" className="h-12 w-full bg-transparent text-sm focus-visible:outline-none! placeholder:text-muted-foreground" />
      </div>
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="p-4 text-center text-sm text-muted-foreground">No results</Command.Empty>
        {(!q || NAV.some((n) => n.label.toLowerCase().includes(q.toLowerCase()))) && <Command.Group heading="Go to" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
          {NAV.filter((n) => !q || n.label.toLowerCase().includes(q.toLowerCase())).map((n) => (
            <Command.Item key={n.href} value={n.href} onSelect={() => go(n.href)} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm text-foreground data-[selected=true]:bg-accent">
              <n.icon aria-hidden className="h-4 w-4" />
              {n.label}
            </Command.Item>
          ))}
        </Command.Group>}
        {results && results.bookings.length > 0 && (
          <Command.Group heading="Bookings" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            {results.bookings.map((b) => (
              <Command.Item key={b._id} value={`b-${b._id}`} onSelect={() => go(`/admin/bookings?b=${b._id}`)} className="cursor-pointer rounded-lg px-2 py-2 text-sm text-foreground tabular-nums data-[selected=true]:bg-accent">
                {b.ref}
              </Command.Item>
            ))}
          </Command.Group>
        )}
        {results && results.customers.length > 0 && (
          <Command.Group heading="Customers" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            {results.customers.map((c) => (
              <Command.Item key={c._id} value={`c-${c._id}`} onSelect={() => go(`/admin/customers?c=${c._id}`)} className="cursor-pointer rounded-lg px-2 py-2 text-sm text-foreground data-[selected=true]:bg-accent">
                {c.name} <span className="text-muted-foreground">· {toLocalDisplay(c.phone)}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}
        {results && results.chefs.length > 0 && (
          <Command.Group heading="Chefs" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            {results.chefs.map((c) => (
              <Command.Item key={c._id} value={`ch-${c._id}`} onSelect={() => go(`/admin/chefs?ch=${c._id}`)} className="cursor-pointer rounded-lg px-2 py-2 text-sm text-foreground data-[selected=true]:bg-accent">
                {c.name}
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
    </Command.Dialog>
  );
}
