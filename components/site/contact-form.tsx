"use client";

import { useState } from "react";
import { toE164 } from "@/lib/phone";

type Fields = { name: string; phone: string; message: string; craving: string; website: string };
type Errors = Partial<Record<"name" | "phone" | "message", string>>;

/** Plain checks that mirror enquiryInputSchema (the server re-validates with zod). Keeps zod and react-hook-form off this page. */
function check(v: Fields): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Your name please";
  if (toE164(v.phone.trim()) === null) e.phone = "Enter a valid Kenyan mobile, e.g. 0712 345 678";
  if (v.message.trim().length < 5) e.message = "Tell us a little more";
  return e;
}

function Form() {
  const [v, setV] = useState<Fields>({ name: "", phone: "", message: "", craving: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    if (Object.keys(errors).length) setErrors(check(next));
  };

  if (done)
    return (
      <div role="status" className="rounded-xl border border-line bg-card p-6">
        <p className="font-semibold text-[2rem] leading-tight">Thank you.</p>
        <p className="mt-3 text-ink-2">We&rsquo;ll be in touch shortly.</p>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={async (ev) => {
        ev.preventDefault();
        setError(null);
        const errs = check(v);
        setErrors(errs);
        if (Object.keys(errs).length) {
          document.getElementById(Object.keys(errs)[0])?.focus();
          return;
        }
        setSubmitting(true);
        try {
          const res = await fetch("/api/enquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) });
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) throw new Error(json.error ?? "Something went wrong. Please try again.");
          setDone(true);
        } catch (e) {
          setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        } finally {
          setSubmitting(false);
        }
      }}
      className="space-y-6"
    >
      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} />
      </div>

      {(
        [
          ["name", "Your name", "name", "text"],
          ["phone", "Phone", "tel", "tel"],
        ] as const
      ).map(([key, label, auto, type]) => (
        <div key={key}>
          <label htmlFor={key} className="mb-2 block text-sm font-medium">{label}</label>
          <input id={key} type={type} autoComplete={auto} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-err` : undefined} className="field" value={v[key]} onChange={set(key)} />
          {errors[key] && <p id={`${key}-err`} role="alert" className="mt-2 text-sm text-saffron">{errors[key]}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium">Message</label>
        <textarea id="message" rows={5} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} className="field min-h-32! py-4" value={v.message} onChange={set("message")} />
        {errors.message && <p id="message-err" role="alert" className="mt-2 text-sm text-saffron">{errors.message}</p>}
      </div>
      <div>
        <label htmlFor="craving" className="mb-2 block text-sm font-medium">What are you craving? <span className="text-ink-2">(optional)</span></label>
        <input id="craving" className="field" value={v.craving} onChange={set("craving")} />
      </div>
      {error && <p role="alert" className="text-saffron">{error}</p>}
      <button type="submit" disabled={isSubmitting} className="btn disabled:opacity-60">
        {isSubmitting ? "Sending" : "Send message"} <span aria-hidden className="arrow">→</span>
      </button>
    </form>
  );
}

export function ContactForm() {
  return <Form />;
}
