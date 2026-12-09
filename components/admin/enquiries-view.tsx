"use client";

import { useMutation, useQuery } from "convex/react";
import { Inbox, MessageCircle, Phone } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { cx } from "@/lib/cx";
import { toLocalDisplay } from "@/lib/phone";
import { EmptyState, PageHeader, Skeleton } from "./kit";

function ago(ms: number): string {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });
}

/** One list, newest first. Unread rows carry a saffron dot and a heavier name; replying marks them read. */
export function EnquiriesView() {
  const rows = useQuery(api.enquiries.list, {});
  const setStatus = useMutation(api.enquiries.setStatus);
  const markRead = (id: Id<"enquiries">, status: string) => {
    if (status === "unread") void setStatus({ id, status: "read" });
  };
  return (
    <div>
      <PageHeader title="Enquiries" />
      <div className="a-card divide-y divide-border">
        {rows === undefined ? (
          <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState icon={<Inbox strokeWidth={1.25} />} title="No enquiries yet." />
        ) : (
          rows.map((e) => {
            const unread = e.status === "unread";
            return (
              <article key={e._id} className="flex flex-wrap items-start gap-x-4 gap-y-3 p-5">
                <span aria-hidden className={cx("mt-1.5 size-2 shrink-0 rounded-full", unread ? "bg-saffron" : "bg-transparent")} />
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h2 className={cx(unread ? "font-semibold" : "font-medium")}>
                      {e.name}
                      {unread && <span className="sr-only"> (unread)</span>}
                    </h2>
                    <span className="text-xs text-muted-foreground">{ago(e.createdAt)}</span>
                  </div>
                  <p className="text-muted-foreground">
                    {toLocalDisplay(e.phone)}
                    {e.craving ? ` · ${e.craving}` : ""}
                  </p>
                  <p className={cx("mt-2 whitespace-pre-wrap leading-relaxed", !unread && "text-muted-foreground")}>{e.message}</p>
                </div>
                <div className="flex gap-2">
                  <a href={`https://wa.me/${e.phone.replace("+", "")}`} target="_blank" rel="noreferrer" onClick={() => markRead(e._id, e.status)} className="a-btn a-btn-secondary">
                    <MessageCircle aria-hidden className="size-4" /> WhatsApp
                  </a>
                  <a href={`tel:${e.phone}`} onClick={() => markRead(e._id, e.status)} className="a-btn a-btn-secondary">
                    <Phone aria-hidden className="size-4" /> Call
                  </a>
                  {unread && (
                    <button type="button" onClick={() => markRead(e._id, e.status)} className="a-btn a-btn-tertiary">
                      Mark read
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
