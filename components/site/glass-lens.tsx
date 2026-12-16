/**
 * Liquid Glass "lensing": SVG displacement maps that bend what is behind a glass control near its edges,
 * the way a thick lens refracts. Used through `backdrop-filter: url(#lg-lens-*)`. Chromium applies it;
 * Safari and Firefox ignore the declaration and keep the plain blur, so nothing breaks there.
 * Two maps because a wide capsule and a small button need different edge widths.
 */
function map(xEdge: number, yEdge: number, channel: "r" | "g") {
  const grad = (id: string, vertical: boolean, edge: number) =>
    `<linearGradient id='${id}' x1='0' y1='0' x2='${vertical ? 0 : 1}' y2='${vertical ? 1 : 0}'>` +
    `<stop offset='0' stop-color='${id === "x" ? "rgb(255,0,0)" : "rgb(0,255,0)"}'/>` +
    `<stop offset='${edge}' stop-color='${id === "x" ? "rgb(128,0,0)" : "rgb(0,128,0)"}'/>` +
    `<stop offset='${1 - edge}' stop-color='${id === "x" ? "rgb(128,0,0)" : "rgb(0,128,0)"}'/>` +
    `<stop offset='1' stop-color='${id === "x" ? "rgb(0,0,0)" : "rgb(0,0,0)"}'/></linearGradient>`;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs>` +
    (channel === "r" ? grad("x", false, xEdge) : grad("y", true, yEdge)) +
    `</defs><rect width='100' height='100' fill='url(#${channel === "r" ? "x" : "y"})'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function Lens({ id, xEdge, yEdge, scale }: { id: string; xEdge: number; yEdge: number; scale: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage href={map(xEdge, yEdge, "r")} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="mx" />
      <feImage href={map(xEdge, yEdge, "g")} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="my" />
      <feComposite in="mx" in2="my" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function GlassLens() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="pointer-events-none absolute size-0">
      <defs>
        <Lens id="lg-lens-wide" xEdge={0.035} yEdge={0.34} scale={34} />
        <Lens id="lg-lens-btn" xEdge={0.16} yEdge={0.34} scale={30} />
        <Lens id="lg-lens-panel" xEdge={0.07} yEdge={0.03} scale={36} />
      </defs>
    </svg>
  );
}
