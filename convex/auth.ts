import { convexAuth } from "@convex-dev/auth/server";
import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

/**
 * Admin sign-in: one 5-digit passcode (see convex/passcode.ts). There is no sign-up and no email/password:
 * the only admin account is created from the command line when the passcode is first set.
 */
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    ConvexCredentials({
      id: "passcode",
      authorize: async (credentials, ctx) => {
        const pin = typeof credentials.pin === "string" ? credentials.pin : "";
        const userId = (await ctx.runMutation(internal.passcode.attempt, { pin })) as Id<"users"> | null;
        return userId ? { userId } : null;
      },
    }),
  ],
});
