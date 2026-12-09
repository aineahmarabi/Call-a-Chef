/** Gallery photos in /public/images/dishes. `occasion` is a service slug (lib/services.ts); add it only when a photo really shows that occasion. */
export type GalleryItem = { file?: string; url?: string; alt: string; dish: string; cuisine: string; occasion?: string };

export const GALLERY_CUISINES = ["Coastal & Swahili", "Kenyan & African", "Indian", "Asian", "Continental & international"] as const;

/** Built-in photos now live in the database (Admin > Gallery). Kept empty on purpose. */
export const GALLERY: GalleryItem[] = [];
