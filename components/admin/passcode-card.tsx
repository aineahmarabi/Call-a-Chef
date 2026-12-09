"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Card, errMsg } from "./common";

const digits = (v: string) => v.split("").filter((c) => c >= "0" && c <= "9").join("").slice(0, 5);

/** Change the 5-digit admin passcode. Needs the current one; other signed-in sessions are signed out. */
export function PasscodeCard() {
  const change = useMutation(api.passcode.change);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (cur.length !== 5) return setError("Enter your current 5-digit passcode.");
    if (next.length !== 5) return setError("The new passcode must be exactly 5 digits.");
    if (next !== again) return setError("The two new passcodes don't match.");
    setBusy(true);
    try {
      const r = await change({ current: cur, next });
      if (!r.ok) return setError(r.error);
      toast.success("Passcode changed. Other signed-in devices were signed out.");
      setCur("");
      setNext("");
      setAgain("");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  const field = (id: string, label: string, value: string, set: (v: string) => void, auto: string) => (
    <Field label={label} htmlFor={id} tone="admin">
      <Input tone="admin" id={id} type="password" inputMode="numeric" autoComplete={auto} maxLength={5} value={value} onChange={(e) => set(digits(e.target.value))} aria-invalid={error ? true : undefined} />
    </Field>
  );

  return (
    <Card title="Change passcode">
      <form onSubmit={onSubmit} className="grid max-w-2xl gap-3 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2 sm:max-w-xs">{field("pc-cur", "Current passcode", cur, setCur, "current-password")}</div>
        {field("pc-new", "New passcode", next, setNext, "new-password")}
        {field("pc-again", "New passcode again", again, setAgain, "new-password")}
        <p className="text-xs text-admin-muted sm:col-span-2">5 digits. Easy ones like 12345 or 00000 are refused. Three wrong current passcodes lock sign-in for an hour.</p>
        {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <Button type="submit" variant="admin" disabled={busy} className="sm:w-fit">{busy ? "Changing…" : "Change passcode"}</Button>
      </form>
    </Card>
  );
}
