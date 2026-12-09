import { cacheLife } from "next/cache";
import { api } from "@/convex/_generated/api";
import { intakeClient, intakeSecret } from "@/lib/intake";
import { EMPTY_CONTACT, type Contact } from "@/lib/contact-types";

/**
 * The business contact details, read from Admin > Settings (never from a code file).
 * Cached briefly, so pages stay fast and a saved change shows up on the site within a few minutes.
 */
export async function getContact(): Promise<Contact> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
  try {
    return await intakeClient().query(api.settings.publicContact, { secret: intakeSecret() });
  } catch {
    return EMPTY_CONTACT;
  }
}
