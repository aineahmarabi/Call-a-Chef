import { Suspense } from "react";
import { CustomersView } from "@/components/admin/customers-view";
import { Loading } from "@/components/admin/common";

/** Signed-in, client-rendered page: navigation may wait for auth and data. */
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <CustomersView />
    </Suspense>
  );
}
