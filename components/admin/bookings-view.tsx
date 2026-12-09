"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { DndContext, DragOverlay, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { Columns3, Plus, Table2, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { BOOKING_STATUSES, STATUS_LABEL, type BookingStatus } from "@/lib/constants";
import { cn, formatDate, formatKES } from "@/lib/utils";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Empty, errMsg, Loading, PageHeader, StatusBadge } from "./common";
import { BookingDetail } from "./booking-detail";
import { NewBookingSheet } from "./new-booking";

type Row = NonNullable<ReturnType<typeof useQuery<typeof api.bookings.list>>>[number];

function Card({ b, onOpen, onStatus, overlay }: { b: Row; onOpen: () => void; onStatus: (s: BookingStatus) => void; overlay?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: b._id });
  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      {...(overlay ? {} : listeners)}
      {...(overlay ? {} : attributes)}
      className={cn("touch-manipulation rounded-xl border border-admin-border bg-admin-surface p-3 shadow-admin", isDragging && "opacity-40", overlay && "rotate-1 shadow-xl")}
    >
      <button type="button" onClick={onOpen} className="block w-full cursor-pointer text-left">
        <p className="text-sm font-semibold">{b.customerName}</p>
        <p className="text-xs text-admin-muted tabular-nums">{b.ref}</p>
        <p className="mt-1 text-xs">{formatDate(b.eventDate)} · {b.guests} guests</p>
        {b.chefName && <p className="text-xs text-admin-muted">Chef: {b.chefName}</p>}
      </button>
      {/* Phone-friendly alternative to dragging. */}
      <label className="sr-only" htmlFor={`st-${b._id}`}>Move {b.ref} to status</label>
      <Select tone="admin" id={`st-${b._id}`} value={b.status} onChange={(e) => onStatus(e.target.value as BookingStatus)} className="mt-2 min-h-9 text-xs lg:hidden" onPointerDown={(e) => e.stopPropagation()}>
        {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
      </Select>
    </div>
  );
}

function Column({ status, rows, children }: { status: BookingStatus; rows: Row[]; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} aria-label={STATUS_LABEL[status]} className={cn("w-72 shrink-0 rounded-2xl border border-admin-border bg-admin-bg p-2 transition-colors", isOver && "border-admin-accent bg-admin-accent/10")}>
      <h2 className="flex items-center justify-between px-2 py-2 text-sm font-semibold">
        {STATUS_LABEL[status]} <span className="rounded-full bg-admin-border px-2 text-xs tabular-nums">{rows.length}</span>
      </h2>
      <div className="min-h-16 space-y-2">{children}</div>
    </section>
  );
}

export function BookingsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const openId = params.get("b");
  const bookings = useQuery(api.bookings.list);
  const updateStatus = useMutation(api.bookings.updateStatus);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<"date" | "guests" | "customer">("date");
  const [creating, setCreating] = useState(false);
  const [dragging, setDragging] = useState<Row | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }));

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = (bookings ?? []).filter(
      (b) =>
        (!needle || b.ref.toLowerCase().includes(needle) || b.customerName.toLowerCase().includes(needle) || b.customerPhone.includes(needle.replace(/^0/, "+254")) || b.area.toLowerCase().includes(needle)) &&
        (!status || b.status === status) &&
        (!from || b.eventDate >= from) &&
        (!to || b.eventDate <= to),
    );
    return rows.sort((a, b) => (sort === "guests" ? b.guests - a.guests : sort === "customer" ? a.customerName.localeCompare(b.customerName) : b.eventDate.localeCompare(a.eventDate)));
  }, [bookings, q, status, from, to, sort]);

  const setOpen = (id: string | null) => router.replace(id ? `${pathname}?b=${id}` : pathname);

  async function move(id: Id<"bookings">, to: BookingStatus) {
    try {
      await updateStatus({ id, status: to });
      toast.success(`Moved to ${STATUS_LABEL[to]}`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  }

  function onDragEnd(e: DragEndEvent) {
    setDragging(null);
    const to = e.over?.id as BookingStatus | undefined;
    const b = bookings?.find((x) => x._id === e.active.id);
    if (to && b && b.status !== to) void move(b._id, to);
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        actions={
          <>
            <div role="group" aria-label="View" className="flex rounded-xl border border-admin-border bg-admin-surface p-1">
              {([["kanban", Columns3, "Kanban"], ["table", Table2, "Table"]] as const).map(([v, Icon, label]) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium", view === v ? "bg-admin-accent text-admin-accent-fg" : "text-admin-muted")}>
                  <Icon aria-hidden className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            <Button variant="admin" onClick={() => setCreating(true)}><Plus aria-hidden className="h-4 w-4" /> New booking</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-admin-muted" />
          <Input tone="admin" aria-label="Search bookings" placeholder="Search ref, name, phone, area" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select tone="admin" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </Select>
        <DatePicker tone="admin" aria-label="From date" placeholder="From date" value={from} onChange={setFrom} max={to || undefined} clearable />
        <DatePicker tone="admin" aria-label="To date" placeholder="To date" value={to} onChange={setTo} min={from || undefined} clearable />
        <Select tone="admin" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="date">Newest event first</option>
          <option value="guests">Most guests</option>
          <option value="customer">Customer A–Z</option>
        </Select>
      </div>

      {bookings === undefined ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <Empty title="No bookings match" hint="Try clearing the filters, or add a booking by hand." />
      ) : view === "kanban" ? (
        <DndContext sensors={sensors} onDragStart={(e: DragStartEvent) => setDragging(bookings.find((b) => b._id === e.active.id) ?? null)} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)}>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
            {BOOKING_STATUSES.map((s) => {
              const rows = filtered.filter((b) => b.status === s);
              return (
                <Column key={s} status={s} rows={rows}>
                  {rows.map((b) => <Card key={b._id} b={b} onOpen={() => setOpen(b._id)} onStatus={(st) => void move(b._id, st)} />)}
                </Column>
              );
            })}
          </div>
          <DragOverlay>{dragging && <Card b={dragging} overlay onOpen={() => {}} onStatus={() => {}} />}</DragOverlay>
        </DndContext>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-admin-border bg-admin-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-admin-border text-xs text-admin-muted">
              <tr>{["Ref", "Customer", "Event", "Guests", "Chef", "Labour", "Status"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-admin-border">
              {filtered.map((b) => (
                <tr key={b._id} className="cursor-pointer hover:bg-admin-bg" onClick={() => setOpen(b._id)}>
                  <td className="px-4 py-3 tabular-nums"><button type="button" className="cursor-pointer font-medium underline-offset-4 hover:underline" onClick={(e) => { e.stopPropagation(); setOpen(b._id); }}>{b.ref}</button></td>
                  <td className="px-4 py-3">{b.customerName}</td>
                  <td className="px-4 py-3">{formatDate(b.eventDate)}</td>
                  <td className="px-4 py-3 tabular-nums">{b.guests}</td>
                  <td className="px-4 py-3">{b.chefName ?? <span className="text-admin-muted">—</span>}</td>
                  <td className="px-4 py-3 tabular-nums">{b.labourDue ? formatKES(b.labourDue) : "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingDetail id={openId as Id<"bookings"> | null} onClose={() => setOpen(null)} />
      <NewBookingSheet open={creating} onOpenChange={setCreating} onCreated={(id) => setOpen(id)} />
    </>
  );
}
