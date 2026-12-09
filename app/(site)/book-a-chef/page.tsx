import { Suspense } from "react";
import { BookingFlow } from "@/components/site/booking/booking-flow";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Book a Chef — Let's Get Cooking | Call a Chef",
  description: "Tell us what you have in mind: a quiet dinner for two, a family gathering or a corporate event. Submit your booking request and our team will contact you with a quotation.",
  path: "/book-a-chef",
});

export default function BookPage() {
  return (
    <Suspense fallback={<div aria-busy className="mx-auto min-h-[60svh] max-w-300 px-6 pt-36 md:px-10" />}>
      <BookingFlow />
    </Suspense>
  );
}
