import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const base =
  "min-h-11 w-full rounded-xl border bg-surface px-4 text-base text-foreground placeholder:text-muted-foreground/70 transition focus:border-primary";
const admin =
  "min-h-10 w-full rounded-lg border border-field-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground hover:border-foreground/60 disabled:bg-muted disabled:text-muted-foreground read-only:bg-muted read-only:text-muted-foreground";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { tone?: "site" | "admin" }>(
  ({ className, tone = "site", ...p }, ref) => (
    <input ref={ref} className={cn(tone === "admin" ? admin : cn(base, "border-border"), className)} {...p} />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { tone?: "site" | "admin" }>(
  ({ className, tone = "site", ...p }, ref) => (
    <textarea ref={ref} rows={3} className={cn(tone === "admin" ? admin : cn(base, "border-border py-3"), "py-2", className)} {...p} />
  ),
);
Textarea.displayName = "Textarea";

export { Select } from "./select";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  tone = "site",
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  tone?: "site" | "admin";
  className?: string;
}) {
  return (
    <div className={cn(tone === "admin" ? "space-y-1" : "space-y-1.5", className)}>
      <label htmlFor={htmlFor} className={cn("block", tone === "admin" ? "text-[0.8125rem] font-medium text-foreground" : "text-sm font-semibold")}>
        {label}
      </label>
      {children}
      {hint && !error && <p className={cn("text-sm", tone === "admin" ? "text-xs leading-snug text-muted-foreground" : "text-muted-foreground")}>{hint}</p>}
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-red-700 dark:text-red-400">
          <AlertCircle aria-hidden className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
