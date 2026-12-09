"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { formatDate, formatKES } from "@/lib/utils";
import { toLocalDisplay } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Empty, errMsg, Loading, PageHeader, StatusBadge } from "./common";

function CustomerSheet({ id, onClose }: { id: Id<"customers"> | null; onClose: () => void }) {
  const data = useQuery(api.customers.get, id ? { id } : "skip");
  const update = useMutation(api.customers.update);
  const router = useRouter();
  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && onClose()} title={data?.customer.name ?? "Customer"}>
      {id && data === undefined && <Loading />}
      {id && data && (
        <div className="space-y-5">
          <p className="rounded-xl border border-admin-border bg-admin-surface p-3 text-sm">
            Lifetime labour paid: <strong className="tabular-nums">{formatKES(data.lifetimeLabour)}</strong>
          </p>
          <form
            key={data.customer._id}
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              try {
                await update({
                  id: data.customer._id,
                  name: String(fd.get("name")),
                  phone: String(fd.get("phone")),
                  whatsapp: fd.get("whatsapp") === "on",
                  email: String(fd.get("email") ?? "") || undefined,
                  area: String(fd.get("area") ?? "") || undefined,
                  notes: String(fd.get("notes") ?? "") || undefined,
                });
                toast.success("Customer saved");
              } catch (err) {
                toast.error(errMsg(err));
              }
            }}
          >
            <Field label="Name" htmlFor="cu-name" tone="admin"><Input tone="admin" id="cu-name" name="name" defaultValue={data.customer.name} required /></Field>
            <Field label="Phone" htmlFor="cu-phone" tone="admin"><Input tone="admin" id="cu-phone" name="phone" defaultValue={toLocalDisplay(data.customer.phone)} required /></Field>
            <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="whatsapp" defaultChecked={data.customer.whatsapp} className="h-5 w-5 accent-primary" /> On WhatsApp</label>
            <Field label="Email" htmlFor="cu-email" tone="admin"><Input tone="admin" id="cu-email" name="email" type="email" defaultValue={data.customer.email ?? ""} /></Field>
            <Field label="Area" htmlFor="cu-area" tone="admin"><Input tone="admin" id="cu-area" name="area" defaultValue={data.customer.area ?? ""} /></Field>
            <Field label="Notes" htmlFor="cu-notes" tone="admin"><Textarea tone="admin" id="cu-notes" name="notes" defaultValue={data.customer.notes ?? ""} /></Field>
            <Button type="submit" variant="admin">Save</Button>
          </form>
          <section>
            <h3 className="mb-2 text-sm font-semibold">Booking history</h3>
            {data.bookings.length === 0 ? (
              <p className="text-sm text-admin-muted">No bookings.</p>
            ) : (
              <ul className="divide-y divide-admin-border rounded-xl border border-admin-border bg-admin-surface text-sm">
                {data.bookings.map((b) => (
                  <li key={b._id}>
                    <button type="button" className="flex w-full cursor-pointer items-center justify-between gap-2 p-3 text-left hover:bg-admin-bg" onClick={() => router.push(`/admin/bookings?b=${b._id}`)}>
                      <span><span className="tabular-nums">{b.ref}</span><span className="block text-xs text-admin-muted">{formatDate(b.eventDate)} · {formatKES(b.totals.labourDue)} labour</span></span>
                      <StatusBadge status={b.status} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Sheet>
  );
}

export function CustomersView() {
  const router = useRouter();
  const pathname = usePathname();
  const open = useSearchParams().get("c");
  const customers = useQuery(api.customers.list);
  const [q, setQ] = useState("");
  const rows = (customers ?? []).filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q.replace(/^0/, "+254")));
  return (
    <>
      <PageHeader title="Customers" description="Matched by phone number automatically when a booking comes in." />
      <Input tone="admin" aria-label="Search customers" placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} className="mb-4 sm:max-w-sm" />
      {customers === undefined ? <Loading /> : rows.length === 0 ? <Empty title="No customers yet" hint="They appear here as soon as someone books." /> : (
        <div className="overflow-x-auto rounded-2xl border border-admin-border bg-admin-surface">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-admin-border text-xs text-admin-muted"><tr>{["Name", "Phone", "Area", "Bookings", "Lifetime labour"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-admin-border">
              {rows.map((c) => (
                <tr key={c._id} className="cursor-pointer hover:bg-admin-bg" onClick={() => router.replace(`${pathname}?c=${c._id}`)}>
                  <td className="px-4 py-3 font-medium"><button type="button" className="cursor-pointer underline-offset-4 hover:underline" onClick={(e) => { e.stopPropagation(); router.replace(`${pathname}?c=${c._id}`); }}>{c.name}</button></td>
                  <td className="px-4 py-3 tabular-nums">{toLocalDisplay(c.phone)}</td>
                  <td className="px-4 py-3">{c.area ?? "—"}</td>
                  <td className="px-4 py-3 tabular-nums">{c.bookingCount}</td>
                  <td className="px-4 py-3 tabular-nums">{formatKES(c.lifetimeLabour)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CustomerSheet id={open as Id<"customers"> | null} onClose={() => router.replace(pathname)} />
    </>
  );
}
