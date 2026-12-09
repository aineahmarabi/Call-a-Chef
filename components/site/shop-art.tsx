/** Two small line illustrations for the ingredients choice. Palette comes from the theme tokens. */
const S = "stroke-ink fill-card";
const LINE = { strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Figure({ hat }: { hat?: boolean }) {
  return (
    <g {...LINE} className={S}>
      <rect x="153" y="228" width="14" height="72" rx="6" />
      <rect x="183" y="228" width="14" height="72" rx="6" />
      <rect x="135" y="140" width="80" height="102" rx="22" />
      <circle cx="175" cy="108" r="24" />
      {hat && (
        <>
          <path d="M153 90h44v-4a20 20 0 0 0-8-30 20 20 0 0 0-28 0 20 20 0 0 0-8 30z" />
          <path d="M155 90h40" />
        </>
      )}
    </g>
  );
}

function List({ x, y, ticks }: { x: number; y: number; ticks: number }) {
  return (
    <g {...LINE} className={S} transform={`translate(${x} ${y})`}>
      <rect width="104" height="136" rx="12" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M44 ${34 + i * 28}h44`} className="stroke-ink/40" />
          {i < ticks ? (
            <path d={`M14 ${34 + i * 28} l6 6 l12 -13`} className="stroke-saffron" />
          ) : (
            <rect x="14" y={26 + i * 28} width="18" height="16" rx="4" className="stroke-ink/40 fill-none" />
          )}
        </g>
      ))}
    </g>
  );
}

function Produce({ x, y }: { x: number; y: number }) {
  return (
    <g {...LINE} transform={`translate(${x} ${y})`}>
      <circle cx="14" cy="14" r="16" className="stroke-ink fill-saffron-soft" />
      <circle cx="46" cy="10" r="14" className="stroke-ink fill-saffron" />
      <path d="M30 -2c-2-18 8-28 24-30 2 16-6 28-24 30z" className="stroke-ink fill-card" transform="translate(-6 8)" />
      <path d="M70 4l-8 -26" className="stroke-ink" />
    </g>
  );
}

export function WeShopArt() {
  return (
    <svg viewBox="0 0 480 340" role="img" aria-label="A chef carrying a bag of fresh ingredients, with the shopping list all ticked off" className="h-auto w-full">
      <path d="M20 300h440" {...LINE} className="stroke-ink/30" />
      <Figure hat />
      <path d="M210 160l50 42" strokeWidth="12" strokeLinecap="round" className="stroke-ink" />
      <path d="M210 160l50 42" strokeWidth="6" strokeLinecap="round" className="stroke-card" />
      <Produce x={268} y={186} />
      <g {...LINE} className="stroke-ink fill-saffron">
        <path d="M252 206h72l-6 80a8 8 0 0 1-8 8h-44a8 8 0 0 1-8-8z" />
        <path d="M274 206v-12a14 14 0 0 1 28 0v12" className="fill-none" />
      </g>
      <List x={346} y={96} ticks={4} />
    </svg>
  );
}

export function YouShopArt() {
  return (
    <svg viewBox="0 0 480 340" role="img" aria-label="A person with their shopping list, pushing a trolley of fresh ingredients" className="h-auto w-full">
      <path d="M20 300h440" {...LINE} className="stroke-ink/30" />
      <Figure />
      <path d="M210 160l32 28" strokeWidth="12" strokeLinecap="round" className="stroke-ink" />
      <path d="M210 160l32 28" strokeWidth="6" strokeLinecap="round" className="stroke-card" />
      <Produce x={268} y={176} />
      <g {...LINE} className="stroke-ink fill-card">
        <path d="M236 186h140l-16 78a10 10 0 0 1-10 8h-88a10 10 0 0 1-10-8z" />
        <path d="M252 214h108M258 240h96" className="stroke-ink/40" />
        <circle cx="272" cy="288" r="10" />
        <circle cx="344" cy="288" r="10" />
      </g>
      <List x={366} y={28} ticks={2} />
    </svg>
  );
}
