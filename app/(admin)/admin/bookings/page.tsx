import { Suspense } from "react";
import { BookingsView } from "@/components/admin/bookings-view";
import { Loading } from "@/components/admin/common";

/** Signed-in, client-rendered page: navigation may wait for auth and data. */
export const instant = false;

export default function BookingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <BookingsView />
    </Suspense>
  );
}
