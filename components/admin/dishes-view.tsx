"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { SPECIALITIES, SPECIALITY_LABEL, type Speciality } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Empty, errMsg, Loading, PageHeader } from "./common";
import { uploadImage } from "./upload";

type DishRow = Doc<"dishes"> & { photoUrl: string | null };
type Ing = { name: string; qtyPerServing: number; unit: string };

function DishSheet({ dish, open, onClose }: { dish: DishRow | null; open: boolean; onClose: () => void }) {
  const create = useMutation(api.dishes.create);
  const update = useMutation(api.dishes.update);
  const remove = useMutation(api.dishes.remove);
  const getUrl = useMutation(api.content.generateUploadUrl);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dropPhoto, setDropPhoto] = useState(false);
  const [ings, setIngs] = useState<Ing[] | null>(null);
  const list = ings ?? dish?.defaultIngredients ?? [];
  const close = () => {
    setIngs(null);
    setDropPhoto(false);
    onClose();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      let photoStorageId = dropPhoto ? undefined : dish?.photoStorageId;
      const file = fileRef.current?.files?.[0];
      if (file) photoStorageId = await uploadImage(() => getUrl(), file);
      const body = { name: String(fd.get("name")), cuisine: String(fd.get("cuisine")) as Speciality, defaultIngredients: list.filter((i) => i.name.trim()), photoStorageId, alt: String(fd.get("alt") ?? "").trim() || undefined, featured: fd.get("featured") === "on" };
      if (dish) await update({ id: dish._id, ...body });
      else await create(body);
      toast.success("Dish saved");
      close();
    } catch (err) {
      toast.error(errMsg(err));
    }
  }

  const setRow = (i: number, patch: Partial<Ing>) => setIngs(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()} title={dish?.name ?? "New dish"}>
      <form key={dish?._id ?? "new"} onSubmit={submit} className="space-y-4">
        <Field label="Dish name" htmlFor="di-name" tone="admin"><Input tone="admin" id="di-name" name="name" defaultValue={dish?.name} required /></Field>
        <Field label="Cuisine" htmlFor="di-cuisine" tone="admin">
          <Select tone="admin" id="di-cuisine" name="cuisine" defaultValue={dish?.cuisine ?? "swahili_coastal"}>{SPECIALITIES.map((s) => <option key={s} value={s}>{SPECIALITY_LABEL[s]}</option>)}</Select>
        </Field>
        <fieldset className="space-y-3 rounded-lg border border-admin-border p-3">
          <legend className="px-1 text-sm font-semibold">On the website</legend>
          <Field label="Photo" htmlFor="di-photo" tone="admin" hint="Only a photo you own or have the right to use.">
            <div className="space-y-2">
              {dish?.photoUrl && !dropPhoto && (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={dish.photoUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <button type="button" className="cursor-pointer text-sm text-admin-muted underline" onClick={() => setDropPhoto(true)}>Remove photo</button>
                </div>
              )}
              <input ref={fileRef} id="di-photo" type="file" accept="image/*" className="text-sm" />
            </div>
          </Field>
          <Field label="Picture description" htmlFor="di-alt" tone="admin" hint="For screen readers."><Input tone="admin" id="di-alt" name="alt" defaultValue={dish?.alt ?? ""} /></Field>
          <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={dish?.featured ?? false} className="h-5 w-5 accent-primary" /> Show on the home page (needs a photo)</label>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Default ingredients (per serving)</legend>
          <ul className="space-y-2">
            {list.map((i, idx) => (
              <li key={idx} className="grid grid-cols-[1fr_5rem_4rem_auto] gap-2">
                <Input tone="admin" aria-label="Ingredient" placeholder="Ingredient" value={i.name} onChange={(e) => setRow(idx, { name: e.target.value })} />
                <Input tone="admin" aria-label="Quantity per serving" type="number" step="any" min={0} value={i.qtyPerServing} onChange={(e) => setRow(idx, { qtyPerServing: Number(e.target.value) })} />
                <Input tone="admin" aria-label="Unit" placeholder="kg" value={i.unit} onChange={(e) => setRow(idx, { unit: e.target.value })} />
                <button type="button" aria-label="Remove ingredient" className="cursor-pointer p-2 text-admin-muted hover:text-red-600" onClick={() => setIngs(list.filter((_, j) => j !== idx))}><Trash2 aria-hidden className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
          <Button variant="adminOutline" size="sm" className="mt-2" onClick={() => setIngs([...list, { name: "", qtyPerServing: 0, unit: "kg" }])}><Plus aria-hidden className="h-4 w-4" /> Add ingredient</Button>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit" variant="admin">Save dish</Button>
          {dish && <Button variant="danger" onClick={async () => { try { await remove({ id: dish._id as Id<"dishes"> }); toast.success("Dish deleted"); close(); } catch (e) { toast.error(errMsg(e)); } }}>Delete</Button>}
        </div>
      </form>
    </Sheet>
  );
}

export function DishesView() {
  const dishes = useQuery(api.dishes.list);
  const [editing, setEditing] = useState<DishRow | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader title="Dishes" description="Reusable dishes. Their ingredients scale to guest count to build a shopping list." actions={<Button variant="admin" onClick={() => { setEditing(null); setOpen(true); }}><Plus aria-hidden className="h-4 w-4" /> New dish</Button>} />
      {dishes === undefined ? <Loading /> : dishes.length === 0 ? <Empty title="No dishes in the catalogue" hint="Add one to auto-generate shopping lists." /> : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dishes.map((d) => (
            <li key={d._id}>
              <button type="button" onClick={() => { setEditing(d); setOpen(true); }} className="w-full cursor-pointer rounded-2xl border border-admin-border bg-admin-surface p-4 text-left shadow-admin hover:border-admin-muted">
                <div className="flex items-center gap-3">
                  {d.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={d.photoUrl} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span aria-hidden className="h-14 w-14 shrink-0 rounded-lg bg-admin-border" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{d.name}</span>
                    <span className="block text-xs text-admin-muted">{SPECIALITY_LABEL[d.cuisine]} · {d.defaultIngredients.length} ingredients</span>
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      <DishSheet dish={editing} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
