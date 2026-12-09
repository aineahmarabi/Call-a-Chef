import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Marketing buttons. */
const siteButton = cva(
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        dark: "bg-primary text-primary-foreground hover:opacity-90",
        secondary: "border border-border hover:bg-muted",
        ghost: "hover:bg-muted",
      },
      size: { sm: "min-h-9 px-3 text-sm", md: "px-5 text-sm", lg: "min-h-12 px-7 text-base" },
    },
    defaultVariants: { variant: "dark", size: "md" },
  },
);

/** Admin buttons: the .a-btn family in globals.css (primary / secondary / tertiary). */
const ADMIN = {
  admin: "a-btn a-btn-primary",
  adminOutline: "a-btn a-btn-secondary",
  adminGhost: "a-btn a-btn-tertiary",
  danger: "a-btn a-btn-secondary text-negative",
} as const;

type SiteVariants = VariantProps<typeof siteButton>;
type Variants = { variant?: SiteVariants["variant"] | keyof typeof ADMIN; size?: SiteVariants["size"] };

export function buttonVariants({ variant, size }: Variants = {}): string {
  if (variant && variant in ADMIN) return cn(ADMIN[variant as keyof typeof ADMIN], size === "sm" && "h-8 max-md:h-10");
  return siteButton({ variant: variant as SiteVariants["variant"], size });
}

export function Button({ className, variant, size, type = "button", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & Variants) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...p} />;
}

export function LinkButton({ className, variant, size, ...p }: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...p} />;
}

export function AnchorButton({ className, variant, size, ...p }: ComponentProps<"a"> & Variants) {
  return <a className={cn(buttonVariants({ variant, size }), className)} {...p} />;
}
