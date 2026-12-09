"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";
import { BellMark } from "@/components/brand/logo";
import { useAdminTheme } from "./theme";

const input =
  "h-14 w-full rounded-lg bg-card px-3 text-center font-mono text-2xl tracking-[0.6em] shadow-[0_0_0_1px_#c9c9c9] outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-saffron aria-[invalid=true]:shadow-[0_0_0_1px_var(--negative)] dark:shadow-[0_0_0_1px_#4a4a4a]";

export function Frame({ children }: { children: React.ReactNode }) {
  useAdminTheme();
  return (
    <main className="admin grid min-h-dvh place-items-center bg-background p-4 text-foreground">
      <div className="a-card w-full max-w-[25rem] p-8">{children}</div>
    </main>
  );
}

const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" });

/** Admin sign-in: a single 5-digit passcode. Three wrong tries lock it for an hour. */
export function SignIn() {
  const { signIn } = useAuthActions();
  const state = useQuery(api.passcode.state);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const locked = !!state?.lockedUntil && state.lockedUntil > now;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.length !== 5) return setError("Enter all 5 digits.");
    setBusy(true);
    setError(null);
    try {
      const r = await signIn("passcode", { pin });
      if (!r.signingIn) {
        setPin("");
        setError("That passcode isn’t right.");
      }
    } catch {
      setPin("");
      setError("That passcode isn’t right.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Frame>
      <BellMark className="size-8" />
      <h1 className="mt-5 text-xl font-semibold">Enter your passcode</h1>
      <p className="mt-1 text-muted-foreground">Your 5-digit admin passcode.</p>
      {state === undefined ? null : !state.configured ? (
        <p role="alert" className="mt-6 text-muted-foreground">No passcode has been set up yet. It is created once from the command line by whoever deploys the site.</p>
      ) : locked ? (
        <p role="alert" className="mt-6 text-negative">Too many wrong tries. Sign-in is locked until {clock(state.lockedUntil!)}.</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="passcode" className="sr-only">Passcode</label>
            <input
              id="passcode"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              maxLength={5}
              value={pin}
              onChange={(e) => setPin(e.target.value.split("").filter((c) => c >= "0" && c <= "9").join("").slice(0, 5))}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "pin-error" : undefined}
              className={input}
            />
            {error && <p id="pin-error" role="alert" className="text-negative">{error} Three wrong tries lock sign-in for an hour.</p>}
          </div>
          <button type="submit" disabled={busy} className="a-btn a-btn-primary h-10 w-full">
            {busy ? "Checking…" : "Unlock"}
          </button>
        </form>
      )}
    </Frame>
  );
}

export function NotAuthorised() {
  const { signOut } = useAuthActions();
  return (
    <Frame>
      <BellMark className="size-8" />
      <h1 className="mt-5 text-xl font-semibold">This sign-in doesn&rsquo;t have admin access.</h1>
      <button type="button" onClick={() => void signOut()} className="a-btn a-btn-secondary mt-6 h-10">Sign out</button>
    </Frame>
  );
}
