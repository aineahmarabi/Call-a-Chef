"use client";

import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import type { ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL as string);

/**
 * Convex + auth + toasts. Wrap only the routes that talk to Convex (admin, booking, contact).
 * Keeping it off the home page removes a global `unload` listener, which blocked the
 * back/forward cache and logged a Permissions-Policy console error.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConvexAuthProvider client={convex}>
      <MotionConfig reducedMotion="user">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </MotionConfig>
    </ConvexAuthProvider>
  );
}
