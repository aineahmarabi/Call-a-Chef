"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { GALLERY_CUISINES } from "@/lib/gallery";
import { SERVICES } from "@/lib/services";

import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Empty, errMsg, Loading, PageHeader } from "./common";
import { uploadImage } from "./upload";

type Row = Doc<"galleryPhotos"> & { url: string | null };

function PhotoSheet({ row, creating, onClose }: { row: Row | null; creating: boolean; onClose: () => void }) {
  const create = useMutation(api.content.galleryCreate);
  const update = useMutation(api.content.galleryUpdate);
  const remove = useMutation(api.content.galleryRemove);
  const getUrl = useMutation(api.content.generateUploadUrl);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const fields = {
      dish: String(fd.get("dish") ?? ""),
      cuisine: String(fd.get("cuisine") ?? ""),
      occasion: String(fd.get("occasion") ?? "") || undefined,
      alt: String(fd.get("alt") ?? ""),
      showOnSite: fd.get("showOnSite") === "on",
    };
    setSaving(true);
    try {
      if (row) await update({ id: row._id, ...fields });
      else {
        const file = fileRef.current?.files?.[0];
        if (!file) throw new Error("Choose a photo to upload.");
        await create({ storageId: await uploadImage(() => getUrl(), file), ...fields });
      }
      toast.success("Photo saved");
      onClose();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={creating || !!row} onOpenChange={(o) => { if (!o) onClose(); }} title={row ? row.dish : "Add photo"}>
      <form key={row?._id ?? "new"} onSubmit={onSubmit} className="space-y-3">
        {row ? (
          row.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.url} alt={row.alt} className="max-h-64 w-full rounded-lg object-cover" />
          )
        ) : (
          <Field label="Photo" htmlFor="g-file" tone="admin" hint="JPG, PNG or WebP, up to 8 MB. Only photos you own or have the right to use.">
            <input ref={fileRef} id="g-file" type="file" accept="image/*" required className="text-sm" />
          </Field>
        )}
        <Field label="Dish name" htmlFor="g-dish" tone="admin" hint="Shown under the photo; also what “Request this” fills in on the booking form."><Input tone="admin" id="g-dish" name="dish" defaultValue={row?.dish} required /></Field>
        <Field label="Cuisine" htmlFor="g-cuisine" tone="admin">
          <Select tone="admin" id="g-cuisine" name="cuisine" defaultValue={row?.cuisine ?? GALLERY_CUISINES[0]}>{GALLERY_CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}</Select>
        </Field>
        <Field label="Occasion" htmlFor="g-occ" tone="admin" hint="Only if the photo really shows that occasion.">
          <Select tone="admin" id="g-occ" name="occasion" defaultValue={row?.occasion ?? ""}>
            <option value="">None</option>
            {SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
          </Select>
        </Field>
        <Field label="Picture description" htmlFor="g-alt" tone="admin" hint="For screen readers, e.g. Chicken biryani in a brass dish."><Input tone="admin" id="g-alt" name="alt" defaultValue={row?.alt ?? ""} /></Field>
        <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="showOnSite" defaultChecked={row?.showOnSite ?? true} className="h-5 w-5 accent-primary" /> Show on the website</label>
        <div className="flex items-center justify-between gap-2 pt-2">
          <Button type="submit" variant="admin" disabled={saving}>{saving ? "Saving…" : row ? "Save" : "Upload"}</Button>
          {row && (
            <Button type="button" variant="adminOutline" onClick={async () => { if (!window.confirm("Delete this photo? This cannot be undone.")) return; try { await remove({ id: row._id }); toast.success("Deleted"); onClose(); } catch (err) { toast.error(errMsg(err)); } }}>
              <Trash2 aria-hidden className="h-4 w-4" /> Delete
            </Button>
          )}
        </div>
      </form>
    </Sheet>
  );
}

export function GalleryView() {
  const rows = useQuery(api.content.galleryList);
  const [editId, setEditId] = useState<Id<"galleryPhotos"> | null>(null);
  const [creating, setCreating] = useState(false);
  const editing = rows?.find((r) => r._id === editId) ?? null;
  return (
    <>
      <PageHeader title="Gallery" description="Photos you add here appear on the Gallery page, in front of the built-in ones." actions={<Button variant="admin" onClick={() => setCreating(true)}><Plus aria-hidden className="h-4 w-4" /> Add photo</Button>} />
      {rows === undefined ? <Loading /> : rows.length === 0 ? <Empty title="No uploaded photos yet" hint="The Gallery page still shows the built-in photos. Add your own here." /> : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {rows.map((r) => (
            <li key={r._id}>
              <button type="button" onClick={() => setEditId(r._id)} className="w-full cursor-pointer overflow-hidden rounded-2xl border border-admin-border bg-admin-surface text-left shadow-admin transition hover:border-admin-muted">
                <div className="aspect-[4/3] bg-admin-border">
                  {r.url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.url} alt={r.alt} loading="lazy" className="size-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate font-semibold">{r.dish}</p>
                  <p className="truncate text-xs text-admin-muted">{r.cuisine}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      <PhotoSheet row={editing} creating={creating} onClose={() => { setCreating(false); setEditId(null); }} />
    </>
  );
}
