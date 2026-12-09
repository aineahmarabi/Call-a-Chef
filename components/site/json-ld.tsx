/** Server-rendered JSON-LD. Only verified facts go in: never ratings, reviews, counts or unconfirmed details. */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }} />;
}
