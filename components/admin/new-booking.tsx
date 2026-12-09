"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { useState } from "react";
import { useMutation } from "convex/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { bookingInputSchema, type BookingInput } from "@/lib/validators";
import { CRAVINGS, OCCASIONS, TIME_SLOTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { errMsg } from "./common";

export function NewBookingSheet({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (o: boolean) => void; onCreated: (id: string) => void }) {
  const create = useMutation(api.bookings.createAdmin);
  const [source, setSource] = useState<"admin" | "whatsapp" | "phone">("whatsapp");
  const [cravings, setCravings] = useState<string[]>([]);
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BookingInput>({
    resolver: zodResolver(bookingInputSchema),
    defaultValues: { cravings: [], eventDate: "", eventTime: "", area: "", guests: 4, shoppingMode: "we_shop", name: "", phone: "", whatsapp: true, email: "", notes: "", addressNotes: "", cravingNotes: "", occasion: "" },
  });

  async function onSubmit(d: BookingInput) {
    try {
      const { id } = await create({ ...d, cravings, guests: Number(d.guests), source });
      toast.success("Booking created");
      reset();
      setCravings([]);
      onOpenChange(false);
      onCreated(id);
    } catch (e) {
      toast.error(errMsg(e));
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="New booking">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field label="Source" htmlFor="source" tone="admin">
          <Select tone="admin" id="source" value={source} onChange={(e) => setSource(e.target.value as typeof source)}>
            <option value="whatsapp">WhatsApp</option><option value="phone">Phone call</option><option value="admin">Other</option>
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer name" htmlFor="nb-name" tone="admin" error={errors.name?.message}><Input tone="admin" id="nb-name" {...register("name")} /></Field>
          <Field label="Phone" htmlFor="nb-phone" tone="admin" error={errors.phone?.message}><Input tone="admin" id="nb-phone" type="tel" {...register("phone")} /></Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Cravings</legend>
          <div className="flex flex-wrap gap-2">
            {CRAVINGS.map((c) => (
              <button key={c} type="button" aria-pressed={cravings.includes(c)} onClick={() => setCravings((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))} className={`min-h-9 cursor-pointer rounded-full border px-3 text-xs font-medium ${cravings.includes(c) ? "border-admin-fg bg-admin-fg text-admin-bg" : "border-admin-border"}`}>{c}</button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" htmlFor="nb-date" tone="admin" error={errors.eventDate?.message}><Controller control={control} name="eventDate" render={({ field }) => <DatePicker tone="admin" id="nb-date" value={field.value} onChange={field.onChange} />} /></Field>
          <Field label="Time" htmlFor="nb-time" tone="admin" error={errors.eventTime?.message}>
            <Select tone="admin" id="nb-time" {...register("eventTime")}><option value="">Choose…</option>{TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}</Select>
          </Field>
          <Field label="Area" htmlFor="nb-area" tone="admin" error={errors.area?.message}><Input tone="admin" id="nb-area" {...register("area")} /></Field>
          <Field label="Guests" htmlFor="nb-guests" tone="admin" error={errors.guests?.message}><Input tone="admin" id="nb-guests" type="number" min={1} {...register("guests", { valueAsNumber: true })} /></Field>
          <Field label="Occasion" htmlFor="nb-occ" tone="admin"><Select tone="admin" id="nb-occ" {...register("occasion")}><option value="">—</option>{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</Select></Field>
          <Field label="Groceries" htmlFor="nb-mode" tone="admin"><Select tone="admin" id="nb-mode" {...register("shoppingMode")}><option value="we_shop">We shop</option><option value="client_shops">Client shops</option><option value="discuss">To be discussed</option></Select></Field>
        </div>
        <Field label="Address notes" htmlFor="nb-addr" tone="admin"><Textarea tone="admin" id="nb-addr" {...register("addressNotes")} /></Field>
        <Button type="submit" variant="admin" disabled={isSubmitting} className="w-full">Create booking</Button>
      </form>
    </Sheet>
  );
}
