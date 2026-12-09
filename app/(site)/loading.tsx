/** Route-level skeleton that matches the page-hero layout. No spinners. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-300 px-6 pt-32 md:px-10 md:pt-[200px]">
      <div className="h-4 w-32 animate-pulse rounded-full bg-paper-2" />
      <div className="mt-8 h-16 w-3/4 animate-pulse rounded-2xl bg-paper-2 md:h-24" />
      <div className="mt-6 h-6 w-1/2 animate-pulse rounded-full bg-paper-2" />
      <div className="mt-16 aspect-[21/9] w-full animate-pulse rounded-xl bg-paper-2" />
    </div>
  );
}
