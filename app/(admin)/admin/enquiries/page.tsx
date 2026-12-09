import type { Metadata } from "next";
import { EnquiriesView } from "@/components/admin/enquiries-view";

/** Signed-in, client-rendered page: navigation may wait for auth and data. */
export const instant = false;

export const metadata: Metadata = { title: "Enquiries — Call a Chef" };

export default function Page() {
  return <EnquiriesView />;
}
