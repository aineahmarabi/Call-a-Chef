import type { Id } from "@/convex/_generated/dataModel";

export const MAX_IMAGE_MB = 8;

/** Uploads an image to Convex storage using a one-time URL and returns its storage id. */
export async function uploadImage(getUrl: () => Promise<string>, file: File): Promise<Id<"_storage">> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file (JPG, PNG or WebP).");
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`That image is over ${MAX_IMAGE_MB} MB. Choose a smaller one.`);
  const res = await fetch(await getUrl(), { method: "POST", headers: { "Content-Type": file.type }, body: file });
  if (!res.ok) throw new Error("Image upload failed. Try again.");
  return ((await res.json()) as { storageId: Id<"_storage"> }).storageId;
}
