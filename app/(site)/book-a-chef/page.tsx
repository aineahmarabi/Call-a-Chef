import { Suspense } from "react";
import { BookingFlow } from "@/components/site/booking/booking-flow";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Book a Chef — Tell us what you crave",
  description: "Tell us what you crave. We agree the menu, prepare the shopping list and send a professional chef to cook in your kitchen.",
  path: "/book-a-chef",
});

export default function BookPage() {
  return (
    <Suspense fallback={<div aria-busy className="mx-auto min-h-[60svh] max-w-300 px-6 pt-36 md:px-10" />}>
      <BookingFlow />
    </Suspense>
  );
}
