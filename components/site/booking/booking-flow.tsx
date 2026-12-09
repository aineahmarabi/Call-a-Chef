"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { BookingInput } from "@/lib/validators";
import { CRAVINGS, DIETARY_OPTIONS, MAX_GUESTS, OCCASION_OPTIONS, TIME_SLOTS } from "@/lib/constants";
import { formatKeInput, toE164 } from "@/lib/phone";
import { todayNairobi } from "@/lib/utils";
import { waHref } from "@/lib/contact-types";
import { useContact } from "@/components/site/contact-context";
import { CloseIcon } from "../icons";
import { Summary } from "./summary";

const STORAGE_KEY = "cac-booking-v1";
const STEPS = ["Service & cuisine", "When & where", "Ingredients", "Your details"] as const;

type Values = Omit<BookingInput, "shoppingMode" | "email" | "notes" | "addressNotes" | "occasion" | "dietary" | "cravingNotes" | "website"> & {
  shoppingMode?: BookingInput["shoppingMode"];
  email: string;
  notes: string;
  addressNotes: string;
  occasion: string;
  dietary: string;
  cravingNotes: string;
  website: string;
  dietTags: string[];
  consent: boolean;
};
type Errors = Record<string, string>;

const DEFAULTS: Values = {
  cravings: [],
  cravingNotes: "",
  eventDate: "",
  eventTime: "",
  area: "",
  addressNotes: "",
  guests: 4,
  occasion: "",
  dietary: "",
  name: "",
  phone: "",
  whatsapp: true,
  email: "",
  notes: "",
  website: "",
  dietTags: [],
  consent: false,
};

const HEADINGS: Record<number, React.ReactNode> = {
  0: (
    <>
      What would you like us to <em>cook?</em>
    </>
  ),
  1: (
    <>
      When, where and how <em>many?</em>
    </>
  ),
  2: (
    <>
      How should we handle the <em>ingredients?</em>
    </>
  ),
  3: (
    <>
      Almost there. Your <em>details.</em>
    </>
  ),
};

/** Turn the free text from the home page ("mahamri & mbaazi") into chips, keeping the words too. */
function fromCravingParam(text: string): { cravings: string[]; cravingNotes: string } {
  const lower = text.toLowerCase();
  const cravings = CRAVINGS.filter((c) => c !== "Other" && lower.includes(c.toLowerCase().replace(" & ", " ").split(" ")[0]));
  const exact = CRAVINGS.some((c) => c.toLowerCase() === lower);
  return { cravings: cravings.length ? cravings : [], cravingNotes: exact ? "" : text };
}

function readStore(): { values?: Partial<Values>; step?: number } {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function writeStore(data: { values: unknown; step: number }) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* private mode or full: not worth interrupting anyone */
  }
}

/**
 * Plain per-step checks that mirror bookingInputSchema (the server re-validates with zod).
 * Hand-written so the booking page ships neither zod nor react-hook-form.
 */
function check(step: number, v: Values, today: string): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!v.occasion) e.occasion = "Choose the service you would like";
    if (!v.cravings.length) e.cravings = "Pick at least one cuisine, or choose Other and tell us what you would love to eat.";
  }
  if (step === 1) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.eventDate)) e.eventDate = "Pick the date you would like us to cook";
    else if (today && v.eventDate < today) e.eventDate = "That date has already passed. Pick today or later.";
    if (!v.eventTime) e.eventTime = "Pick your preferred arrival time";
    if (v.area.trim().length < 2) e.area = "Tell us your location or area, so we know where to send the chef";
    if (!(Number(v.guests) >= 1)) e.guests = "At least 1 guest";
    else if (Number(v.guests) > MAX_GUESTS) e.guests = "For more than 50 guests, please contact us";
  }
  if (step === 2 && !v.shoppingMode) e.shoppingMode = "Choose how the ingredients will be sourced";
  if (step === 3) {
    if (v.name.trim().length < 2) e.name = "Your name please";
    if (toE164(v.phone.trim()) === null) e.phone = "Enter a valid Kenyan mobile, e.g. 0712 345 678";
    if (!v.email.trim()) e.email = "Enter your email address so we can send your confirmation";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "That email looks off";
    if (!v.consent) e.consent = "Please agree so we can use your details to respond to your request";
  }
  return e;
}

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={id} role="alert" className="mt-2 text-sm text-saffron">
      {msg}
    </p>
  ) : null;
}

function Flow() {
  const bigTableHref = waHref(useContact().whatsappNumber, "Hi Call a Chef, I would like to plan a meal for more than 50 guests.");
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  /** Which way the last step change went: 1 forward, -1 back, 0 first load. Drives the slide direction. */
  const [dir, setDir] = useState<0 | 1 | -1>(0);
  const [v, setV] = useState<Values>(DEFAULTS);
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const prevStep = useRef(0);
  const inited = useRef(false);

  // Restore saved answers, then let ?craving= and ?occasion= take precedence.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (inited.current) return;
      inited.current = true;
      const saved = readStore();
      const next: Values = { ...DEFAULTS, ...saved.values, website: "" };
      const craving = params.get("craving")?.slice(0, 120);
      if (craving) {
        const f = fromCravingParam(craving);
        next.cravings = [...new Set([...next.cravings, ...f.cravings])];
        if (f.cravingNotes && !next.cravingNotes) next.cravingNotes = f.cravingNotes;
      }
      const occ = OCCASION_OPTIONS.find((o) => o.slug === params.get("occasion"));
      if (occ) next.occasion = occ.label;
      setV(next);
      setStep(craving || occ ? 0 : Math.min(Math.max(saved.step ?? 0, 0), 3));
      setToday(todayNairobi());
      setReady(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [params]);

  // Never lose input on back/forward.
  useEffect(() => {
    if (ready) writeStore({ values: { ...v, website: "" }, step });
  }, [v, step, ready]);

  // Move focus to the new step's heading.
  useEffect(() => {
    if (prevStep.current !== step) heading.current?.focus({ preventScroll: false });
    prevStep.current = step;
  }, [step]);

  /** Update one answer. Once a field shows an error, re-check it as it changes so the message clears when fixed. */
  function set<K extends keyof Values>(k: K, val: Values[K]) {
    const nv = { ...v, [k]: val };
    setV(nv);
    if (errors[k as string] || Object.keys(errors).length) {
      const fresh = check(step, nv, today);
      setErrors((prev) => Object.fromEntries(Object.keys(prev).filter((key) => fresh[key]).map((key) => [key, fresh[key]])));
    }
  }
  const reg = (k: "cravingNotes" | "eventDate" | "eventTime" | "area" | "addressNotes" | "occasion" | "dietary" | "name" | "email" | "notes" | "website") => ({
    name: k,
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value),
  });

  function next() {
    setServerError(null);
    const errs = check(step, v, today);
    setErrors(errs);
    const firstKey = Object.keys(errs)[0];
    if (firstKey) {
      document.getElementById(firstKey)?.focus();
      return;
    }
    setDir(1);
    setStep((s) => s + 1);
  }

  async function submit() {
    const errs = check(3, v, today);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...v,
          guests: Number(v.guests),
          dietary: [...v.dietTags, v.dietary.trim()].filter(Boolean).join(", "),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
      if (!res.ok || !json.ref) throw new Error(json.error ?? "Something went wrong. Please try again, or contact us.");
      const { ref } = json;
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      router.push(`/book-a-chef/confirmed/${encodeURIComponent(ref)}`);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong. Please try again, or contact us.");
      setSubmitting(false);
    }
  }

  const last = step === STEPS.length - 1;
  const guests = Number(v.guests ?? 4);
  const msg = (k: string) => errors[k];
  const summary = {
    cravings: v.cravings,
    eventDate: v.eventDate,
    eventTime: v.eventTime,
    guests,
    area: v.area,
    occasion: v.occasion,
    dietary: [...v.dietTags, v.dietary.trim()].filter(Boolean).join(", "),
    shoppingMode: v.shoppingMode,
  };

  return (
    <form
      noValidate
      aria-busy={!ready}
      onSubmit={(e) => {
        e.preventDefault();
        if (last) void submit();
        else next();
      }}
      onKeyDown={(e) => {
        const t = e.target as HTMLElement;
        if (e.key === "Enter" && t.tagName === "INPUT" && (t as HTMLInputElement).type !== "checkbox") {
          e.preventDefault();
          if (last) void submit();
          else next();
        }
      }}
      className="mx-auto max-w-300 px-6 pb-32 pt-24 md:px-10 md:pb-24 md:pt-28 lg:pb-0 lg:pt-24"
    >
      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...reg("website")} />
      </div>

      <nav aria-label="Breadcrumb" className="mb-6 text-[0.9375rem] text-ink-2 lg:mb-3">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="link-draw tap">Home</Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page">Book a Chef</li>
        </ol>
      </nav>

      <nav aria-label="Progress" className="lg:max-w-[calc(58.333%-1rem)]">
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((label, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={label}>
                <div className="h-px bg-line">
                  <div className={`h-px origin-left bg-ink transition-transform duration-500 ${i <= step ? "scale-x-100" : "scale-x-0"}`} />
                </div>
                {done ? (
                  <button type="button" onClick={() => { setDir(i > step ? 1 : -1); setStep(i); }} className="mt-3 block min-h-11 text-left text-sm text-ink-2 hover:text-ink">
                    <span className="chapter">0{i + 1}</span>
                    <span className="mt-1 block max-sm:sr-only">{label}</span>
                    <span className="sr-only sm:hidden">{label}, go back</span>
                  </button>
                ) : (
                  <p aria-current={current ? "step" : undefined} className={`mt-3 text-sm ${current ? "text-ink" : "text-ink-2"}`}>
                    <span className="chapter">0{i + 1}</span>
                    <span className={`mt-1 block max-sm:sr-only ${current ? "font-medium" : ""}`}>{label}</span>
                    <span className="sr-only sm:hidden">{label}</span>
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-12 grid gap-12 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        <div className="overflow-x-clip lg:col-span-7">
          <div key={step} className={dir === 0 ? "rise" : dir > 0 ? "slide-next" : "slide-prev"}>
            <p className="chapter">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 ref={heading} tabIndex={-1} className="h2 mt-4 scroll-mt-28 focus-visible:outline-none! lg:mt-2">
              {HEADINGS[step]}
            </h1>
            {step === 0 && <p className="lead mt-4 max-w-[34rem] lg:mt-3">Let&rsquo;s get cooking! Tell us what you have in mind: a quiet dinner for two, a family gathering or a corporate event.</p>}

            <div className="mt-10 max-w-[34rem] space-y-8 lg:mt-5 lg:space-y-5">
              {step === 0 && (
                <>
                  <div>
                    <label htmlFor="occasion" className="mb-2 block text-sm font-medium">
                      Preferred service
                    </label>
                    <select id="occasion" aria-invalid={!!errors.occasion} aria-describedby={errors.occasion ? "occasion-err" : undefined} className="field" {...reg("occasion")}>
                      <option value="">Choose a service</option>
                      {OCCASION_OPTIONS.map((o) => (
                        <option key={o.slug}>{o.label}</option>
                      ))}
                    </select>
                    <Err id="occasion-err" msg={msg("occasion")} />
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-sm font-medium">Preferred cuisine <span className="text-ink-2">(pick any that sound good)</span></legend>
                    <ul className="flex flex-wrap gap-2">
                      {CRAVINGS.map((c) => {
                        const on = v.cravings.includes(c);
                        return (
                          <li key={c}>
                            <button
                              type="button"
                              aria-pressed={on}
                              className="chip"
                              onClick={() => {
                                set("cravings", on ? v.cravings.filter((x) => x !== c) : [...v.cravings, c]);
                              }}
                            >
                              {c}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <Err id="cravings-err" msg={msg("cravings")} />
                  </fieldset>
                  <div>
                    <label htmlFor="cravingNotes" className="mb-2 block text-sm font-medium">
                      Dishes you have in mind <span className="text-ink-2">(optional)</span>
                    </label>
                    <textarea id="cravingNotes" rows={4} placeholder="A favourite dish or family recipe? Tell us and we will explore how to include it." className="field min-h-32! py-4 lg:min-h-24!" {...reg("cravingNotes")} />
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="eventDate" className="mb-2 block text-sm font-medium">
                        Date
                      </label>
                      <DatePicker id="eventDate" value={v.eventDate} onChange={(x) => set("eventDate", x)} min={today || undefined} placeholder="Pick a date" aria-invalid={!!errors.eventDate} aria-describedby={errors.eventDate ? "eventDate-err" : undefined} />
                      <Err id="eventDate-err" msg={msg("eventDate")} />
                    </div>
                    <div>
                      <label htmlFor="eventTime" className="mb-2 block text-sm font-medium">
                        Preferred arrival time
                      </label>
                      <select id="eventTime" aria-invalid={!!errors.eventTime} aria-describedby={errors.eventTime ? "eventTime-err" : undefined} className="field" {...reg("eventTime")}>
                        <option value="">Choose a time</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                      <Err id="eventTime-err" msg={msg("eventTime")} />
                    </div>
                  </div>

                      <div>
                        <p id="guests-label" className="mb-2 text-sm font-medium">
                          Number of guests
                        </p>
                        <div role="group" aria-labelledby="guests-label" className="flex items-center gap-4">
                          <button type="button" aria-label="Fewer guests" disabled={v.guests <= 1} className="btn-line min-h-12! w-12! px-0! disabled:opacity-40" onClick={() => set("guests", Math.max(1, Number(v.guests) - 1))}>
                            −
                          </button>
                          <output aria-live="polite" className="min-w-[4ch] text-center font-mono text-3xl tabular-nums">
                            {v.guests > MAX_GUESTS ? `${MAX_GUESTS}+` : v.guests}
                            <span className="sr-only"> guests</span>
                          </output>
                          <button type="button" aria-label="More guests" disabled={v.guests > MAX_GUESTS} className="btn-line min-h-12! w-12! px-0! disabled:opacity-40" onClick={() => set("guests", Math.min(MAX_GUESTS + 1, Number(v.guests) + 1))}>
                            +
                          </button>
                        </div>
                        {guests > MAX_GUESTS && (
                          <p role="status" className="mt-3 text-ink-2">
                            That is a big table.{" "}
                            {bigTableHref ? (
                              <a className="link-draw" href={bigTableHref} target="_blank" rel="noopener noreferrer">
                                Let&rsquo;s talk on WhatsApp →
                              </a>
                            ) : (
                              <a className="link-draw" href="/contact">
                                Get in touch →
                              </a>
                            )}
                          </p>
                        )}
                        <Err id="guests-err" msg={msg("guests")} />
                      </div>

                  <div>
                    <label htmlFor="area" className="mb-2 block text-sm font-medium">
                      Location / Area
                    </label>
                    <input id="area" autoComplete="address-level2" placeholder="Kilimani" aria-invalid={!!errors.area} aria-describedby={errors.area ? "area-err" : undefined} className="field" {...reg("area")} />
                    <Err id="area-err" msg={msg("area")} />
                  </div>
                  <div>
                    <label htmlFor="addressNotes" className="mb-2 block text-sm font-medium">
                      Address details <span className="text-ink-2">(optional)</span>
                    </label>
                    <input id="addressNotes" autoComplete="street-address" className="field" {...reg("addressNotes")} />
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-sm font-medium">Dietary requirements <span className="text-ink-2">(optional)</span></legend>
                    <ul className="flex flex-wrap gap-2">
                      {DIETARY_OPTIONS.map((d) => {
                        const on = v.dietTags.includes(d);
                        return (
                          <li key={d}>
                            <button type="button" aria-pressed={on} className="chip" onClick={() => set("dietTags", on ? v.dietTags.filter((x) => x !== d) : [...v.dietTags, d])}>
                              {d}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <label htmlFor="dietary" className="sr-only">Dietary details</label>
                    <textarea id="dietary" rows={2} placeholder="Allergies or anything else we should know" className="field mt-3 min-h-20! py-4" {...reg("dietary")} />
                  </fieldset>
                </>
              )}

              {step === 2 && (
                <fieldset>
                  <legend className="sr-only">Preferred ingredient arrangement</legend>
                  <div role="radiogroup" aria-label="Preferred ingredient arrangement" className="grid gap-4">
                    {(
                      [
                        ["client_shops", "I will provide the ingredients", "You purchase the ingredients for your selected menu. Our chef arrives ready to cook."],
                        ["we_shop", "CALL A CHEF should organise the shopping", "We buy the ingredients on your behalf. The cost and any shopping or delivery charges are agreed with you first."],
                        ["discuss", "I would like to discuss this", "Not sure yet? Our team will talk it through with you."],
                      ] as const
                    ).map(([val, title, body]) => {
                      const on = v.shoppingMode === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => set("shoppingMode", val)}
                          className={`rounded-xl border p-6 text-left transition-colors duration-200 md:p-8 ${on ? "border-ink bg-card outline outline-1 outline-ink" : "border-line bg-card hover:border-ink/40"}`}
                        >
                          <span className="flex items-center justify-between gap-4">
                            <span className="font-semibold text-[1.75rem] leading-tight">{title}</span>
                            <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full border ${on ? "border-ink bg-ink" : "border-line"}`}>
                              {on && <span className="size-2 rounded-full bg-paper" />}
                            </span>
                          </span>
                          <span className="mt-3 block text-ink-2">{body}</span>
                        </button>
                      );
                    })}
                  </div>
                  <Err id="shoppingMode-err" msg={msg("shoppingMode")} />
                  <p className="mt-6 text-ink-2">Whichever option you choose, you stay in control of your menu, ingredients and overall experience.</p>
                </fieldset>
              )}

              {step === 3 && (
                <>
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium">
                      Full name
                    </label>
                    <input id="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} className="field" {...reg("name")} />
                    <Err id="name-err" msg={msg("name")} />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-2 block text-sm font-medium">
                      Mobile number
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0712 345 678"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "phone-err" : undefined}
                      className="field"
                      value={v.phone}
                      onChange={(e) => set("phone", formatKeInput(e.target.value))}
                    />
                    <Err id="phone-err" msg={msg("phone")} />
                  </div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="size-5 accent-[var(--ink)]" checked={v.whatsapp} onChange={(e) => set("whatsapp", e.target.checked)} />
                    <span>This number is on WhatsApp</span>
                  </label>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium">
                      Email address
                    </label>
                    <input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} className="field" {...reg("email")} />
                    <Err id="email-err" msg={msg("email")} />
                  </div>
                  <div>
                    <label htmlFor="notes" className="mb-2 block text-sm font-medium">
                      Additional instructions <span className="text-ink-2">(optional)</span>
                    </label>
                    <textarea id="notes" rows={3} className="field min-h-28! py-4" {...reg("notes")} />
                  </div>
                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input id="consent" type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--ink)]" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-err" : undefined} checked={v.consent} onChange={(e) => set("consent", e.target.checked)} />
                      <span className="text-ink-2">
                        I agree that Call a Chef may collect and use these details to respond to my request, as set out in the{" "}
                        <Link href="/privacy" className="link-draw text-ink" target="_blank">Privacy Policy</Link> and{" "}
                        <Link href="/terms" className="link-draw text-ink" target="_blank">Terms</Link>.
                      </span>
                    </label>
                    <Err id="consent-err" msg={msg("consent")} />
                  </div>
                </>
              )}

              {serverError && (
                <p role="alert" className="text-saffron">
                  {serverError}
                </p>
              )}
            </div>

            <div className="mt-12 flex max-w-[34rem] items-center justify-between gap-4 lg:sticky lg:bottom-0 lg:z-10 lg:mt-5 lg:bg-paper/90 lg:py-4 lg:backdrop-blur-sm">
              {step > 0 ? (
                <button type="button" onClick={() => { setDir(-1); setStep(step - 1); }} className="link-draw min-h-12">
                  ← Back
                </button>
              ) : (
                <span />
              )}
              <button type="submit" disabled={submitting || !ready} className="btn disabled:opacity-60">
                {last ? (submitting ? "Sending" : "Submit my booking request") : "Continue"} <span aria-hidden className="arrow">→</span>
              </button>
            </div>
          </div>
        </div>

        <aside aria-label="Your request" className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="sticky top-24">
            <Summary v={summary} compact />
          </div>
        </aside>
      </div>

      {/* Mobile: the summary folds into a bottom sheet. */}
      {/* Mobile: the summary folds into a bottom sheet (native dialog: focus trap and Escape come free). */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <button type="button" onClick={() => sheet.current?.showModal()} className="flex min-h-11 w-full items-center justify-end gap-2 text-sm font-medium">
          <span>View your request</span>
          <span aria-hidden>→</span>
        </button>
      </div>
      <dialog
        ref={sheet}
        aria-labelledby="sheet-title"
        onClick={(e) => e.target === sheet.current && sheet.current?.close()}
        className="site fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85svh] w-full max-w-none overflow-y-auto rounded-t-[24px] bg-paper p-0 text-ink backdrop:bg-ink/40"
      >
        <div className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
          <div className="flex items-center justify-between">
            <h2 id="sheet-title" className="font-semibold text-[1.75rem]">
              Your request
            </h2>
            <button type="button" onClick={() => sheet.current?.close()} className="btn-line min-h-11! w-11! px-0!" aria-label="Close">
              <CloseIcon className="size-5" />
            </button>
          </div>
          <Summary v={summary} className="mt-5" />
        </div>
      </dialog>
    </form>
  );
}

export function BookingFlow() {
  return <Flow />;
}
