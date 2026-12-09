import Image from "next/image";
import { cx } from "@/lib/cx";

/** A dish photo from /public/images/dishes. Decorative-first: pass a plain description as `alt`. */
export function DishPhoto({ file, alt, ratio = "aspect-[4/3]", sizes = "(min-width: 1024px) 560px, 100vw", className }: { file: string; alt: string; ratio?: string; sizes?: string; className?: string }) {
  return (
    <div className={cx("relative overflow-hidden rounded-xl bg-paper-2", ratio, className)}>
      <Image src={`/images/dishes/${file}`} alt={alt} fill sizes={sizes} quality={75} className="object-cover" />
    </div>
  );
}
