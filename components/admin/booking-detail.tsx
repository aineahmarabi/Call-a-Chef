"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Download, ExternalLink, MessageCircle, Paperclip, Send, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  BOOKING_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABEL,
  SPECIALITY_LABEL,
  STATUS_LABEL,
  TIME_SLOTS,
  type BookingStatus,
} from "@/lib/constants";
import { formatDate, formatDateTime, formatKES } from "@/lib/utils";
import { toLocalDisplay } from "@/lib/phone";
import { whatsappLink } from "@/lib/site-config";
import { chefJobText, customerShareText, renderTemplate, type ShareData } from "@/lib/whatsapp-templates";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { errMsg, Loading, Section, StatusBadge } from "./common";

const num = (fd: FormData, k: string) => Number(fd.get(k));
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const linkBtn =
  "inline-flex min-h-9 items-center gap-2 rounded-xl border border-admin-border bg-admin-surface px-3 text-sm font-semibold hover:bg-admin-bg";
const trashBtn = "cursor-pointer p-2 text-admin-muted hover:text-red-600";

function Money({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-admin-muted">{label}</span>
      <span className={`tabular-nums ${strong ? "font-semibold" : ""}`}>{formatKES(value)}</span>
    </div>
  );
}

type Detail = NonNullable<ReturnType<typeof useQuery<typeof api.bookings.get>>>;
type Settings = ReturnType<typeof useQuery<typeof api.settings.get>>;

export function BookingDetail({ id, onClose }: { id: Id<"bookings"> | null; onClose: () => void }) {
  const data = useQuery(api.bookings.get, id ? { id } : "skip");
  const settings = useQuery(api.settings.get);
  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && onClose()} title={data ? data.booking.ref : "Booking"} wide>
      {id && data === undefined && <Loading />}
      {id && data === null && <p className="text-sm text-admin-muted">Booking not found.</p>}
      {id && data && <Body id={id} d={data} settings={settings ?? null} />}
    </Sheet>
  );
}

function Body({ id, d, settings }: { id: Id<"bookings">; d: Detail; settings: Settings }) {
  const { booking: b, customer, chef, totals } = d;
  const m = {
    status: useMutation(api.bookings.updateStatus),
    details: useMutation(api.bookings.updateDetails),
    notes: useMutation(api.bookings.setInternalNotes),
    addDish: useMutation(api.bookings.addDish),
    rmDish: useMutation(api.bookings.removeDish),
    gen: useMutation(api.bookings.generateShoppingFromDishes),
    addItem: useMutation(api.bookings.addShoppingItem),
    updItem: useMutation(api.bookings.updateShoppingItem),
    rmItem: useMutation(api.bookings.removeShoppingItem),
    addLabour: useMutation(api.bookings.addLabourLine),
    rmLabour: useMutation(api.bookings.removeLabourLine),
    addPay: useMutation(api.bookings.addPayment),
    rmPay: useMutation(api.bookings.removePayment),
    addExp: useMutation(api.bookings.addExpense),
    rmExp: useMutation(api.bookings.removeExpense),
    upload: useMutation(api.bookings.generateUploadUrl),
    assign: useMutation(api.bookings.assignChef),
    unassign: useMutation(api.bookings.unassignChef),
  };
  const chefs = useQuery(api.chefs.forAssignment, { date: b.eventDate, bookingId: id });
  const [warn, setWarn] = useState<{ chefId: Id<"chefs">; warnings: string[] } | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const receiptRef = useRef<HTMLInputElement>(null);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    try {
      await fn();
      if (ok) toast.success(ok);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const share: ShareData = {
    ref: b.ref,
    customerName: customer?.name ?? "there",
    eventDate: b.eventDate,
    eventTime: b.eventTime,
    area: b.area,
    addressNotes: b.addressNotes,
    guests: b.guests,
    dietary: b.dietary,
    shoppingMode: b.shoppingMode,
    dishes: d.dishes.map((x) => ({ name: x.name, servings: x.servings })),
    shopping: d.shopping.map((x) => ({ name: x.name, qty: x.qty, unit: x.unit, estCost: x.estCost })),
    labourTotal: totals.labourDue,
    notes: b.customerNotes,
  };
  const customerText = settings?.templateCustomer ? renderTemplate(settings.templateCustomer, share) : customerShareText(share);
  const chefText = settings?.templateChef ? renderTemplate(settings.templateChef, share) : chefJobText(share);

  async function downloadPdf() {
    setPdfBusy(true);
    try {
      const [{ pdf }, { BookingPdf }] = await Promise.all([import("@react-pdf/renderer"), import("./booking-pdf")]);
      const blob = await pdf(
        <BookingPdf
          d={{
            header: settings?.pdfHeader ?? "Call a Chef — Your Cravings. Our Chefs. Your Home.",
            ref: b.ref,
            customerName: share.customerName,
            eventDate: b.eventDate,
            eventTime: b.eventTime,
            area: b.area,
            guests: b.guests,
            shoppingMode: b.shoppingMode,
            dishes: share.dishes,
            shopping: share.shopping,
            labour: d.labour.map((l) => ({ description: l.description, qty: l.qty, unitPrice: l.unitPrice })),
          }}
        />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${b.ref}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setPdfBusy(false);
    }
  }

  async function assign(chefId: Id<"chefs">, force?: boolean) {
    try {
      const r = await m.assign({ bookingId: id, chefId, force });
      if (!r.ok) setWarn({ chefId, warnings: r.warnings });
      else {
        setWarn(null);
        toast.success("Confirmed");
      }
    } catch (e) {
      toast.error(errMsg(e));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{customer?.name}</p>
          <p className="text-sm text-admin-muted">
            {customer ? toLocalDisplay(customer.phone) : ""}
            {customer?.email ? ` · ${customer.email}` : ""}
          </p>
          <p className="mt-1 text-xs text-admin-muted">
            Source: {b.source} · Created {formatDateTime(b.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusBadge status={b.status} />
          <label className="sr-only" htmlFor="status">
            Status
          </label>
          <Select
            tone="admin"
            id="status"
            value={b.status}
            onChange={(e) => void run(() => m.status({ id, status: e.target.value as BookingStatus }))}
            className="w-auto"
          >
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="adminOutline" size="sm" onClick={() => void downloadPdf()} disabled={pdfBusy}>
          <Download aria-hidden className="h-4 w-4" />
          {pdfBusy ? "Preparing…" : "Download PDF"}
        </Button>
        <a href={whatsappLink(customerText, customer?.phone ?? "")} target="_blank" rel="noopener noreferrer" className={linkBtn}>
          <MessageCircle aria-hidden className="h-4 w-4" />
          Share to customer
        </a>
        {chef && (
          <a href={whatsappLink(chefText, chef.phone)} target="_blank" rel="noopener noreferrer" className={linkBtn}>
            <Send aria-hidden className="h-4 w-4" />
            Send job to {chef.name}
          </a>
        )}
      </div>

      <Section title="Event">
        <form
          key={b.updatedAt}
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            void run(
              () =>
                m.details({
                  id,
                  eventDate: str(fd, "eventDate"),
                  eventTime: str(fd, "eventTime"),
                  area: str(fd, "area"),
                  addressNotes: str(fd, "addressNotes"),
                  guests: num(fd, "guests"),
                  occasion: str(fd, "occasion") || undefined,
                  shoppingMode: str(fd, "shoppingMode") as "we_shop" | "client_shops" | "discuss",
                }),
              "Saved",
            );
          }}
        >
          <Field label="Date" htmlFor="d-date" tone="admin">
            <DatePicker tone="admin" id="d-date" name="eventDate" defaultValue={b.eventDate} required />
          </Field>
          <Field label="Time" htmlFor="d-time" tone="admin">
            <Select tone="admin" id="d-time" name="eventTime" defaultValue={b.eventTime}>
              {[...new Set([b.eventTime, ...TIME_SLOTS])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Area" htmlFor="d-area" tone="admin">
            <Input tone="admin" id="d-area" name="area" defaultValue={b.area} required />
          </Field>
          <Field label="Guests" htmlFor="d-guests" tone="admin">
            <Input tone="admin" id="d-guests" name="guests" type="number" min={1} defaultValue={b.guests} required />
          </Field>
          <Field label="Occasion" htmlFor="d-occ" tone="admin">
            <Input tone="admin" id="d-occ" name="occasion" defaultValue={b.occasion ?? ""} />
          </Field>
          <Field label="Shopping" htmlFor="d-mode" tone="admin">
            <Select tone="admin" id="d-mode" name="shoppingMode" defaultValue={b.shoppingMode}>
              <option value="we_shop">We shop</option>
              <option value="client_shops">Client shops</option>
              <option value="discuss">To be discussed</option>
            </Select>
          </Field>
          <Field label="Address notes" htmlFor="d-addr" tone="admin" className="sm:col-span-2">
            <Textarea tone="admin" id="d-addr" name="addressNotes" defaultValue={b.addressNotes} />
          </Field>
          <p className="text-xs text-admin-muted sm:col-span-2">
            Cravings: {b.cravings.join(", ") || "—"}
            {b.cravingNotes ? ` · “${b.cravingNotes}”` : ""}
            {b.dietary ? ` · Dietary & allergies: “${b.dietary}”` : ""}
            {b.customerNotes ? ` · Customer notes: “${b.customerNotes}”` : ""}
          </p>
          <Button type="submit" variant="admin" size="sm" className="sm:col-span-2 sm:w-fit">
            Save event
          </Button>
        </form>
      </Section>

      <Section title="Chef">
        {chef ? (
          <div className="flex items-center justify-between gap-2 text-sm">
            <span>
              {chef.name} <span className="text-admin-muted">· {toLocalDisplay(chef.phone)}</span>
            </span>
            <Button variant="adminOutline" size="sm" onClick={() => void run(() => m.unassign({ bookingId: id }), "Chef unassigned")}>
              Unassign
            </Button>
          </div>
        ) : (
          <p className="text-sm text-admin-muted">No chef yet. Available chefs for {formatDate(b.eventDate)}:</p>
        )}
        <ul className="mt-3 space-y-2">
          {chefs === undefined && (
            <li>
              <Loading />
            </li>
          )}
          {chefs
            ?.filter((c) => c._id !== b.chefId)
            .map((c) => (
              <li key={c._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-admin-border p-2 text-sm">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-admin-muted">{c.specialities.map((s) => SPECIALITY_LABEL[s]).join(", ")}</p>
                  {c.clashRef && <p className="text-xs font-medium text-amber-700 dark:text-amber-300">Already booked: {c.clashRef}</p>}
                  {c.blocked && <p className="text-xs font-medium text-amber-700 dark:text-amber-300">Unavailable: {c.blocked}</p>}
                </div>
                <Button variant="adminOutline" size="sm" onClick={() => void assign(c._id)}>
                  Assign
                </Button>
              </li>
            ))}
          {chefs?.length === 0 && <li className="text-sm text-admin-muted">No active chefs. Add one under Chefs.</li>}
        </ul>
        {warn && (
          <div role="alert" className="mt-3 rounded-xl border border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-500/10 dark:text-amber-100">
            <p className="font-semibold">Possible double-booking</p>
            <ul className="mt-1 list-disc pl-5">
              {warn.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="admin" onClick={() => void assign(warn.chefId, true)}>
                Assign anyway
              </Button>
              <Button size="sm" variant="adminOutline" onClick={() => setWarn(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section
        title="Menu"
        action={
          <Button
            size="sm"
            variant="adminOutline"
            onClick={() =>
              void run(async () => {
                const r = await m.gen({ bookingId: id });
                toast.info(r.added ? `Added ${r.added} items to the shopping list` : "No new items. Add catalogue dishes first.");
              })
            }
          >
            <Wand2 aria-hidden className="h-4 w-4" />
            Generate list
          </Button>
        }
      >
        <ul className="divide-y divide-admin-border text-sm">
          {d.dishes.length === 0 && <li className="py-2 text-admin-muted">No dishes yet.</li>}
          {d.dishes.map((x) => (
            <li key={x._id} className="flex items-center justify-between py-2">
              <span>
                {x.name} <span className="text-admin-muted">· serves {x.servings}</span>
              </span>
              <button type="button" aria-label={`Remove ${x.name}`} className={trashBtn} onClick={() => void run(() => m.rmDish({ id: x._id }))}>
                <Trash2 aria-hidden className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            void run(async () => {
              await m.addDish({ bookingId: id, name: str(fd, "name"), servings: num(fd, "servings") });
              f.reset();
            });
          }}
        >
          <Input tone="admin" name="name" aria-label="Dish name" placeholder="Dish" required className="flex-1" />
          <Input tone="admin" name="servings" aria-label="Servings" type="number" min={1} defaultValue={b.guests} className="w-20" required />
          <Button type="submit" variant="admin" size="sm">
            Add
          </Button>
        </form>
      </Section>

      <Section title={`Shopping list (${b.shoppingMode === "we_shop" ? "we shop" : b.shoppingMode === "discuss" ? "to be discussed" : "client shops"})`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="text-left text-xs text-admin-muted">
              <tr>
                <th className="py-1 font-medium">Item</th>
                <th className="font-medium">Qty</th>
                <th className="font-medium">Est. cost</th>
                <th className="font-medium">Actual</th>
                <th className="font-medium">Bought</th>
                <th>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {d.shopping.map((i) => (
                <tr key={i._id}>
                  <td className="py-1.5">{i.name}</td>
                  <td>
                    {i.qty} {i.unit}
                  </td>
                  <td>
                    <Input
                      tone="admin"
                      aria-label={`Estimated cost for ${i.name}`}
                      type="number"
                      min={0}
                      defaultValue={i.estCost ?? ""}
                      className="h-8 min-h-8 w-24"
                      onBlur={(e) => {
                        const v = e.target.value === "" ? undefined : Math.round(Number(e.target.value));
                        if (v !== i.estCost) void run(() => m.updItem({ id: i._id, estCost: v }));
                      }}
                    />
                  </td>
                  <td>
                    <Input
                      tone="admin"
                      aria-label={`Actual cost for ${i.name}`}
                      type="number"
                      min={0}
                      defaultValue={i.actualCost ?? ""}
                      className="h-8 min-h-8 w-24"
                      onBlur={(e) => {
                        const v = e.target.value === "" ? undefined : Math.round(Number(e.target.value));
                        if (v !== i.actualCost) void run(() => m.updItem({ id: i._id, actualCost: v }));
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`${i.name} purchased`}
                      className="h-5 w-5 accent-primary"
                      checked={i.purchased}
                      onChange={(e) => void run(() => m.updItem({ id: i._id, purchased: e.target.checked }))}
                    />
                  </td>
                  <td>
                    <button type="button" aria-label={`Remove ${i.name}`} className={trashBtn} onClick={() => void run(() => m.rmItem({ id: i._id }))}>
                      <Trash2 aria-hidden className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {d.shopping.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-2 text-admin-muted">
                    No items yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <form
          className="mt-3 grid grid-cols-[1fr_4rem_4rem_5rem_auto] gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            void run(async () => {
              await m.addItem({
                bookingId: id,
                name: str(fd, "name"),
                qty: num(fd, "qty"),
                unit: str(fd, "unit") || "pcs",
                estCost: fd.get("est") ? Math.round(num(fd, "est")) : undefined,
              });
              f.reset();
            });
          }}
        >
          <Input tone="admin" name="name" aria-label="Item" placeholder="Item" required />
          <Input tone="admin" name="qty" aria-label="Quantity" type="number" step="any" min={0} placeholder="Qty" required />
          <Input tone="admin" name="unit" aria-label="Unit" placeholder="kg" />
          <Input tone="admin" name="est" aria-label="Estimated cost" type="number" min={0} placeholder="Est." />
          <Button type="submit" variant="admin" size="sm">
            Add
          </Button>
        </form>
        <div className="mt-3 space-y-1 border-t border-admin-border pt-3">
          <Money label="Estimated total" value={totals.shoppingEst} />
          <Money label="Actual total" value={totals.shoppingActual} />
        </div>
      </Section>

      <Section title="Labour charges (revenue)">
        <ul className="divide-y divide-admin-border text-sm">
          {d.labour.length === 0 && <li className="py-2 text-admin-muted">No labour lines yet. Add a package, per-head or custom amount.</li>}
          {d.labour.map((l) => (
            <li key={l._id} className="flex items-center justify-between gap-2 py-2">
              <span>
                {l.description}{" "}
                <span className="text-admin-muted">
                  · {l.qty} × {formatKES(l.unitPrice)}
                </span>
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                {formatKES(l.qty * l.unitPrice)}
                <button type="button" aria-label={`Remove ${l.description}`} className={trashBtn} onClick={() => void run(() => m.rmLabour({ id: l._id }))}>
                  <Trash2 aria-hidden className="h-4 w-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 grid grid-cols-[1fr_4rem_6rem_auto] gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            void run(async () => {
              await m.addLabour({ bookingId: id, description: str(fd, "description"), qty: num(fd, "qty"), unitPrice: Math.round(num(fd, "unitPrice")) });
              f.reset();
            });
          }}
        >
          <Input tone="admin" name="description" aria-label="Description" placeholder="e.g. Chef, per head" required />
          <Input tone="admin" name="qty" aria-label="Quantity" type="number" step="any" min={0} defaultValue={1} required />
          <Input tone="admin" name="unitPrice" aria-label="Unit price (KES)" type="number" min={0} placeholder="KES" required />
          <Button type="submit" variant="admin" size="sm">
            Add
          </Button>
        </form>
      </Section>

      <Section title="Balances">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1 rounded-xl bg-admin-bg p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Labour (revenue)</p>
            <Money label="Due" value={totals.labourDue} />
            <Money label="Paid" value={totals.labourPaid} />
            <Money label="Outstanding" value={totals.labourOutstanding} strong />
          </div>
          <div className="space-y-1 rounded-xl border border-dashed border-admin-border p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Ingredients (pass-through)</p>
            <Money label="Spent" value={totals.ingredientsSpent} />
            <Money label="Reimbursed" value={totals.ingredientsReimbursed} />
            <Money label="Outstanding" value={totals.ingredientsOutstanding} strong />
          </div>
        </div>
      </Section>

      <Section title="Payments">
        <ul className="divide-y divide-admin-border text-sm">
          {d.payments.length === 0 && <li className="py-2 text-admin-muted">No payments recorded.</li>}
          {d.payments.map((p) => (
            <li key={p._id} className="flex items-center justify-between gap-2 py-2">
              <span>
                {p.kind === "labour" ? "Labour" : "Ingredient reimbursement"}{" "}
                <span className="text-admin-muted">
                  · {PAYMENT_METHOD_LABEL[p.method]}
                  {p.reference ? ` · ${p.reference}` : ""} · {formatDateTime(p.paidAt)}
                </span>
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                {formatKES(p.amount)}
                <button type="button" aria-label="Remove payment" className={trashBtn} onClick={() => void run(() => m.rmPay({ id: p._id }))}>
                  <Trash2 aria-hidden className="h-4 w-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_6rem_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            void run(async () => {
              await m.addPay({
                bookingId: id,
                kind: str(fd, "kind") as "labour" | "ingredient_reimbursement",
                method: str(fd, "method") as (typeof PAYMENT_METHODS)[number],
                amount: Math.round(num(fd, "amount")),
                reference: str(fd, "reference") || undefined,
                paidAt: Date.now(),
              });
              f.reset();
            }, "Payment recorded");
          }}
        >
          <Select tone="admin" name="kind" aria-label="Payment kind">
            <option value="labour">Labour</option>
            <option value="ingredient_reimbursement">Ingredients</option>
          </Select>
          <Select tone="admin" name="method" aria-label="Method">
            {PAYMENT_METHODS.map((x) => (
              <option key={x} value={x}>
                {PAYMENT_METHOD_LABEL[x]}
              </option>
            ))}
          </Select>
          <Input tone="admin" name="amount" aria-label="Amount (KES)" type="number" min={1} placeholder="KES" required />
          <Input tone="admin" name="reference" aria-label="Reference" placeholder="Ref" />
          <Button type="submit" variant="admin" size="sm">
            Record
          </Button>
        </form>
      </Section>

      <Section title="Ingredient expenses (we shop)">
        <ul className="divide-y divide-admin-border text-sm">
          {d.expenses.length === 0 && <li className="py-2 text-admin-muted">No expenses yet.</li>}
          {d.expenses.map((x) => (
            <li key={x._id} className="flex items-center justify-between gap-2 py-2">
              <span>
                {x.description}{" "}
                {x.receiptUrl && (
                  <a href={x.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-admin-muted underline">
                    <ExternalLink aria-hidden className="h-3 w-3" />
                    receipt
                  </a>
                )}
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                {formatKES(x.amount)}
                <button type="button" aria-label={`Remove ${x.description}`} className={trashBtn} onClick={() => void run(() => m.rmExp({ id: x._id }))}>
                  <Trash2 aria-hidden className="h-4 w-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 grid grid-cols-[1fr_6rem_auto_auto] gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            const file = receiptRef.current?.files?.[0];
            void run(async () => {
              let storageId: Id<"_storage"> | undefined;
              if (file) {
                const url = await m.upload();
                const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
                if (!res.ok) throw new Error("Receipt upload failed");
                storageId = ((await res.json()) as { storageId: Id<"_storage"> }).storageId;
              }
              await m.addExp({ bookingId: id, description: str(fd, "description"), amount: Math.round(num(fd, "amount")), receiptStorageId: storageId, spentAt: Date.now() });
              f.reset();
            }, "Expense added");
          }}
        >
          <Input tone="admin" name="description" aria-label="What was bought" placeholder="e.g. Market shopping" required />
          <Input tone="admin" name="amount" aria-label="Amount (KES)" type="number" min={1} placeholder="KES" required />
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-lg border border-admin-border px-3 text-sm hover:bg-admin-bg">
            <Paperclip aria-hidden className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Receipt</span>
            <input ref={receiptRef} type="file" accept="image/*,application/pdf" className="sr-only" />
          </label>
          <Button type="submit" variant="admin" size="sm">
            Add
          </Button>
        </form>
      </Section>

      <Section title="Internal notes">
        <Textarea
          tone="admin"
          aria-label="Internal notes"
          defaultValue={b.internalNotes ?? ""}
          placeholder="Only visible to admins"
          onBlur={(e) => {
            if (e.target.value !== (b.internalNotes ?? "")) void run(() => m.notes({ id, notes: e.target.value }), "Notes saved");
          }}
        />
      </Section>

      <Section title="Activity">
        <ol className="space-y-2 border-l border-admin-border pl-4 text-sm">
          {d.activity.map((a) => (
            <li key={a._id} className="relative">
              <span aria-hidden className="absolute -left-[1.4rem] top-1.5 h-2 w-2 rounded-full bg-admin-accent" />
              {a.message}
              <span className="block text-xs text-admin-muted">
                {a.actor} · {formatDateTime(a.at)}
              </span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
