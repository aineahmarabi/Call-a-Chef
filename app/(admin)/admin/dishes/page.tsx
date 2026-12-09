import { Suspense } from "react";
import { DishesView } from "@/components/admin/dishes-view";
import { Loading } from "@/components/admin/common";

/** Signed-in, client-rendered page: navigation may wait for auth and data. */
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <DishesView />
    </Suspense>
  );
}
