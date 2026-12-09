"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { SPECIALITIES, SPECIALITY_LABEL, type Speciality } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";
import { toLocalDisplay } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Empty, errMsg, Loading, PageHeader, StatusBadge } from "./common";

function ChefSheet({ id, creating, onClose }: { id: Id<"chefs"> | null; creating: boolean; onClose: () => void }) {
  const data = useQuery(api.chefs.get, id ? { id } : "skip");
  const create = useMutation(api.chefs.create);
  const update = useMutation(api.chefs.update);
  const upload = useMutation(api.chefs.generateUploadUrl);
  const block = useMutation(api.chefs.blockDate);
  const unblock = useMutation(api.chefs.unblockDate);
  const [picked, setPicked] = useState<Speciality[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [blockDate, setBlockDate] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const open = creating || !!id;
  const chef = data?.chef;
  const specs = picked ?? chef?.specialities ?? [];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaving(true);
    try {
      let photoStorageId = chef?.photoStorageId;
      const file = fileRef.current?.files?.[0];
      if (file) {
        const url = await upload();
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": file.type }, body: file });
        if (!res.ok) throw new Error("Photo upload failed");
        photoStorageId = ((await res.json()) as { storageId: Id<"_storage"> }).storageId;
      }
      const base = { name: String(fd.get("name")), phone: String(fd.get("phone")), specialities: specs, active: fd.get("active") === "on", notes: String(fd.get("notes") ?? "") || undefined, photoStorageId, showOnSite: fd.get("showOnSite") === "on", experience: String(fd.get("experience") ?? "").trim(), expertise: String(fd.get("expertise") ?? "").trim(), credentials: String(fd.get("credentials") ?? "").trim(), signatureDishes: String(fd.get("signatureDishes") ?? "").trim(), languages: String(fd.get("languages") ?? "").trim(), availability: String(fd.get("availability") ?? "").trim() };
      if (id) await update({ id, ...base });
      else await create(base);
      toast.success("Chef saved");
      setPicked(null);
      onClose();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) { setPicked(null); onClose(); } }} title={chef?.name ?? "New chef"}>
      {id && data === undefined && <Loading />}
      {(!id || data) && (
        <div className="space-y-6">
          <form key={id ?? "new"} onSubmit={onSubmit} className="space-y-3">
            <Field label="Name" htmlFor="ch-name" tone="admin" hint="First name or approved professional name. This is what the website shows."><Input tone="admin" id="ch-name" name="name" defaultValue={chef?.name} required /></Field>
            <Field label="Phone" htmlFor="ch-phone" tone="admin" hint="e.g. 0712 345 678"><Input tone="admin" id="ch-phone" name="phone" defaultValue={chef ? toLocalDisplay(chef.phone) : ""} required /></Field>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Specialities</legend>
              <div className="flex flex-wrap gap-2">
                {SPECIALITIES.map((s) => {
                  const on = specs.includes(s);
                  return <button key={s} type="button" aria-pressed={on} onClick={() => setPicked(on ? specs.filter((x) => x !== s) : [...specs, s])} className={cn("min-h-9 cursor-pointer rounded-full border px-3 text-xs font-medium", on ? "border-admin-fg bg-admin-fg text-admin-bg" : "border-admin-border")}>{SPECIALITY_LABEL[s]}</button>;
                })}
              </div>
            </fieldset>
            <Field label="Photo" htmlFor="ch-photo" tone="admin">
              <div className="flex items-center gap-3">
                {/* A Convex storage URL on a 48px avatar: next/image adds nothing here. */}
                {chef?.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={chef.photoUrl} alt={`${chef.name}`} className="h-12 w-12 rounded-full object-cover" />
                )}
                <input ref={fileRef} id="ch-photo" type="file" accept="image/*" className="text-sm" />
              </div>
            </Field>
            <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={chef?.active ?? true} className="h-5 w-5 accent-primary" /> Active</label>
            <fieldset className="space-y-3 rounded-lg border border-admin-border p-3">
              <legend className="px-1 text-sm font-semibold">Public profile</legend>
              <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="showOnSite" defaultChecked={chef?.showOnSite ?? false} className="h-5 w-5 accent-primary" /> Show on the website (needs the chef’s consent and a photo)</label>
              <Field label="Experience" htmlFor="ch-exp" tone="admin" hint="e.g. 12 years cooking professionally"><Input tone="admin" id="ch-exp" name="experience" defaultValue={chef?.experience ?? ""} /></Field>
              <Field label="Areas of expertise" htmlFor="ch-expertise" tone="admin" hint="Separate with commas, e.g. Biriani, Seafood, Mahamri"><Input tone="admin" id="ch-expertise" name="expertise" defaultValue={chef?.expertise ?? ""} /></Field>
              <Field label="Signature dishes" htmlFor="ch-sig" tone="admin" hint="Separate with commas, e.g. Pilau, Chicken Tikka Masala"><Input tone="admin" id="ch-sig" name="signatureDishes" defaultValue={chef?.signatureDishes ?? ""} /></Field>
              <Field label="Languages spoken" htmlFor="ch-lang" tone="admin" hint="Optional. Separate with commas, e.g. English, Kiswahili"><Input tone="admin" id="ch-lang" name="languages" defaultValue={chef?.languages ?? ""} /></Field>
              <Field label="Availability" htmlFor="ch-avail" tone="admin" hint="e.g. Weekends and evenings"><Input tone="admin" id="ch-avail" name="availability" defaultValue={chef?.availability ?? ""} /></Field>
              <Field label="Credentials" htmlFor="ch-cred" tone="admin" hint="Only what has been verified. One per line: qualifications, certificates, kitchens worked in"><Textarea tone="admin" id="ch-cred" name="credentials" defaultValue={chef?.credentials ?? ""} /></Field>
            </fieldset>
            <Field label="Notes (internal)" htmlFor="ch-notes" tone="admin"><Textarea tone="admin" id="ch-notes" name="notes" defaultValue={chef?.notes ?? ""} /></Field>
            <Button type="submit" variant="admin" disabled={saving}>{saving ? "Saving…" : "Save chef"}</Button>
          </form>

          {id && data && (
            <>
              <section>
                <h3 className="mb-2 text-sm font-semibold">Availability: blocked dates</h3>
                <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; const fd = new FormData(f); if (!blockDate) { toast.error("Pick a date to block"); return; } try { await block({ chefId: id, date: blockDate, reason: String(fd.get("reason") ?? "") || undefined }); f.reset(); setBlockDate(""); } catch (err) { toast.error(errMsg(err)); } }}>
                  <DatePicker tone="admin" aria-label="Date to block" placeholder="Date to block" value={blockDate} onChange={setBlockDate} className="min-w-44" />
                  <Input tone="admin" name="reason" aria-label="Reason" placeholder="Reason" className="flex-1" />
                  <Button type="submit" variant="adminOutline" size="sm">Block</Button>
                </form>
                <ul className="mt-2 divide-y divide-admin-border text-sm">
                  {data.unavailability.length === 0 && <li className="py-2 text-admin-muted">No blocked dates.</li>}
                  {data.unavailability.map((u) => (
                    <li key={u._id} className="flex items-center justify-between py-1.5"><span>{formatDate(u.date)}{u.reason ? <span className="text-admin-muted"> · {u.reason}</span> : null}</span><button type="button" aria-label={`Unblock ${u.date}`} className="cursor-pointer p-2 text-admin-muted hover:text-red-600" onClick={() => void unblock({ id: u._id })}><Trash2 aria-hidden className="h-4 w-4" /></button></li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="mb-2 text-sm font-semibold">Assignment history</h3>
                <ul className="divide-y divide-admin-border text-sm">
                  {data.bookings.length === 0 && <li className="py-2 text-admin-muted">No assignments yet.</li>}
                  {data.bookings.map((b) => <li key={b._id} className="flex items-center justify-between py-2"><span><span className="tabular-nums">{b.ref}</span> <span className="text-admin-muted">· {formatDate(b.eventDate)}</span></span><StatusBadge status={b.status} /></li>)}
                </ul>
              </section>
            </>
          )}
        </div>
      )}
    </Sheet>
  );
}

export function ChefsView() {
  const router = useRouter();
  const pathname = usePathname();
  const open = useSearchParams().get("ch");
  const chefs = useQuery(api.chefs.list);
  const [creating, setCreating] = useState(false);
  return (
    <>
      <PageHeader title="Chefs" description="Chefs don't log in. You manage their records and send them jobs on WhatsApp." actions={<Button variant="admin" onClick={() => setCreating(true)}><Plus aria-hidden className="h-4 w-4" /> Add chef</Button>} />
      {chefs === undefined ? <Loading /> : chefs.length === 0 ? <Empty title="No chefs yet" hint="Add your first chef to start assigning bookings." /> : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chefs.map((c) => (
            <li key={c._id}>
              <button type="button" onClick={() => router.replace(`${pathname}?ch=${c._id}`)} className="w-full cursor-pointer rounded-2xl border border-admin-border bg-admin-surface p-4 text-left shadow-admin transition hover:border-admin-muted">
                <div className="flex items-center justify-between gap-2"><p className="font-semibold">{c.name}</p><span className={cn("rounded-full px-2 py-0.5 text-xs", c.active ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-admin-border")}>{c.active ? "Active" : "Inactive"}</span></div>
                <p className="mt-1 text-sm text-admin-muted tabular-nums">{toLocalDisplay(c.phone)}</p>
                <p className="mt-2 text-xs">{c.specialities.map((s) => SPECIALITY_LABEL[s]).join(" · ") || "No specialities"}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ChefSheet id={open as Id<"chefs"> | null} creating={creating} onClose={() => { setCreating(false); router.replace(pathname); }} />
    </>
  );
}
