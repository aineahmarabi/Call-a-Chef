"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

const ROWS: [string[], string][] = [
  [["⌘", "K"], "Open the command palette"],
  [["/"], "Search"],
  [["N"], "New booking"],
  [["G", "then", "H"], "Go to Home"],
  [["G", "then", "B"], "Go to Bookings"],
  [["?"], "Show this list"],
];

function typing(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/** Global admin shortcuts. Ignored while typing or with a modifier held. */
export function useShortcuts({ openPalette }: { openPalette: () => void }) {
  const router = useRouter();
  const [help, setHelp] = useState(false);
  const g = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      const k = e.key.toLowerCase();
      const armed = Date.now() - g.current < 1200;
      g.current = 0;
      if (k === "/") { e.preventDefault(); openPalette(); }
      else if (k === "?") { e.preventDefault(); setHelp(true); }
      else if (k === "n") { e.preventDefault(); router.push("/admin/bookings?new=1"); }
      else if (k === "g") g.current = Date.now();
      else if (armed && k === "h") router.push("/admin");
      else if (armed && k === "b") router.push("/admin/bookings");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, openPalette]);
  return { help, setHelp };
}

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40" />
        <Dialog.Content aria-describedby={undefined} className="admin a-card fixed left-1/2 top-1/2 z-[61] w-[92vw] max-w-sm -translate-x-1/2 -translate-y-1/2 bg-card p-5 text-foreground">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold">Keyboard shortcuts</Dialog.Title>
            <Dialog.Close aria-label="Close" className="grid size-8 place-items-center rounded-lg hover:bg-accent">
              <X aria-hidden className="size-4" />
            </Dialog.Close>
          </div>
          <dl className="mt-4 space-y-3">
            {ROWS.map(([keys, label]) => (
              <div key={label} className="flex items-center justify-between gap-4">
                <dt>{label}</dt>
                <dd className="flex items-center gap-1">
                  {keys.map((k, i) =>
                    k === "then" ? <span key={i} className="text-xs text-muted-foreground">then</span> : <kbd key={i} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{k}</kbd>,
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
