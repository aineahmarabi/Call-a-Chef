"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Empty, errMsg, Loading, PageHeader } from "./common";
import { uploadImage } from "./upload";

type Row = Doc<"testimonials"> & { photoUrl: string | null };

function TestimonialSheet({ row, creating, onClose }: { row: Row | null; creating: boolean; onClose: () => void }) {
  const save = useMutation(api.content.testimonialSave);
  const remove = useMutation(api.content.testimonialRemove);
  const getUrl = useMutation(api.content.generateUploadUrl);
  const [saving, setSaving] = useState(false);
  const [dropPhoto, setDropPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaving(true);
    try {
      let photoStorageId: Id<"_storage"> | undefined = dropPhoto ? undefined : row?.photoStorageId;
      const file = fileRef.current?.files?.[0];
      if (file) photoStorageId = await uploadImage(() => getUrl(), file);
      await save({
        id: row?._id,
        name: String(fd.get("name") ?? ""),
        quote: String(fd.get("quote") ?? ""),
        context: String(fd.get("context") ?? ""),
        photoStorageId,
        consent: fd.get("consent") === "on",
        showOnSite: fd.get("showOnSite") === "on",
      });
      toast.success("Testimonial saved");
      onClose();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={creating || !!row} onOpenChange={(o) => { if (!o) onClose(); }} title={row ? row.name : "New testimonial"}>
      <form key={row?._id ?? "new"} onSubmit={onSubmit} className="space-y-3">
        <Field label="Customer name" htmlFor="t-name" tone="admin" hint="As they agreed to be shown, e.g. Wanjiru K."><Input tone="admin" id="t-name" name="name" defaultValue={row?.name} required /></Field>
        <Field label="Testimonial" htmlFor="t-quote" tone="admin"><Textarea tone="admin" id="t-quote" name="quote" rows={5} defaultValue={row?.quote} required /></Field>
        <Field label="Occasion / area" htmlFor="t-ctx" tone="admin" hint="Optional, e.g. Birthday dinner, Kilimani"><Input tone="admin" id="t-ctx" name="context" defaultValue={row?.context ?? ""} /></Field>
        <Field label="Photo (optional)" htmlFor="t-photo" tone="admin" hint="Only a photo the customer agreed to share.">
          <div className="space-y-2">
            {row?.photoUrl && !dropPhoto && (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={row.photoUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
                <button type="button" className="cursor-pointer text-sm text-admin-muted underline" onClick={() => setDropPhoto(true)}>Remove photo</button>
              </div>
            )}
            <input ref={fileRef} id="t-photo" type="file" accept="image/*" className="text-sm" />
          </div>
        </Field>
        <fieldset className="space-y-1 rounded-lg border border-admin-border p-3">
          <legend className="px-1 text-sm font-semibold">Publishing</legend>
          <label className="flex min-h-10 items-start gap-2 text-sm"><input type="checkbox" name="consent" defaultChecked={row?.consent ?? false} className="mt-0.5 h-5 w-5 accent-primary" /> The customer agreed (in writing) to have this shown publicly</label>
          <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="showOnSite" defaultChecked={row?.showOnSite ?? false} className="h-5 w-5 accent-primary" /> Show on the website</label>
          <p className="text-xs text-admin-muted">It only appears on the site when both boxes are ticked.</p>
        </fieldset>
        <div className="flex items-center justify-between gap-2 pt-2">
          <Button type="submit" variant="admin" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          {row && (
            <Button type="button" variant="adminOutline" onClick={async () => { if (!window.confirm("Delete this testimonial? This cannot be undone.")) return; try { await remove({ id: row._id }); toast.success("Deleted"); onClose(); } catch (err) { toast.error(errMsg(err)); } }}>
              <Trash2 aria-hidden className="h-4 w-4" /> Delete
            </Button>
          )}
        </div>
      </form>
    </Sheet>
  );
}

export function TestimonialsView() {
  const rows = useQuery(api.content.testimonialsList);
  const [editId, setEditId] = useState<Id<"testimonials"> | null>(null);
  const [creating, setCreating] = useState(false);
  const editing = rows?.find((r) => r._id === editId) ?? null;
  return (
    <>
      <PageHeader title="Testimonials" description="Shown on the website only with the customer's consent." actions={<Button variant="admin" onClick={() => setCreating(true)}><Plus aria-hidden className="h-4 w-4" /> Add testimonial</Button>} />
      {rows === undefined ? <Loading /> : rows.length === 0 ? <Empty title="No testimonials yet" hint="Add one once a customer has agreed to be quoted." /> : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => {
            const live = r.consent && r.showOnSite;
            return (
              <li key={r._id}>
                <button type="button" onClick={() => setEditId(r._id)} className="h-full w-full cursor-pointer rounded-2xl border border-admin-border bg-admin-surface p-4 text-left shadow-admin transition hover:border-admin-muted">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{r.name}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs", live ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-admin-border")}>{live ? "On the site" : r.showOnSite ? "Needs consent" : "Hidden"}</span>
                  </div>
                  {r.context && <p className="mt-1 text-xs text-admin-muted">{r.context}</p>}
                  <p className="mt-2 line-clamp-4 text-sm">&ldquo;{r.quote}&rdquo;</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <TestimonialSheet row={editing} creating={creating} onClose={() => { setCreating(false); setEditId(null); }} />
    </>
  );
}
