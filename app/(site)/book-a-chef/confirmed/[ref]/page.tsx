import { Suspense } from "react";
import { Confirmation } from "@/components/site/booking/confirmation";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Request received — Call a Chef", description: "Your booking request has been received.", path: "/book-a-chef", noindex: true });

async function Inner({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <Confirmation refCode={decodeURIComponent(ref)} />;
}

export default function ConfirmedPage({ params }: { params: Promise<{ ref: string }> }) {
  return (
    <Suspense fallback={<div aria-busy className="min-h-[70svh]" />}>
      <Inner params={params} />
    </Suspense>
  );
}
