import { ImageResponse } from "next/og";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

/** Brand OG card: paper background, Instrument Serif title, the bell mark, and (once supplied) one food photo cropped on the right. */
export function ogImage(title: string, accentWord?: string, photo = "biriani.jpg") {
  const font = readFileSync(join(root, "app", "fonts", "instrument-serif-latin-400-normal.woff"));
  const photoPath = join(root, "public", "images", photo);
  const photoUri = existsSync(photoPath) ? `data:image/jpeg;base64,${readFileSync(photoPath).toString("base64")}` : null;
  const parts = accentWord && title.includes(accentWord) ? title.split(accentWord) : [title];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FAFAF8", color: "#141210" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: photoUri ? 720 : 1200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
              <path d="M5 17a7 7 0 0 1 14 0H5Z" stroke="#141210" strokeWidth="1.75" strokeLinejoin="round" />
              <path d="M3 20.5h18" stroke="#141210" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M12 8.6V10" stroke="#141210" strokeWidth="1.75" strokeLinecap="round" />
              <circle cx="12" cy="6.9" r="1.6" fill="#C2410C" />
            </svg>
            <div style={{ fontSize: 40, fontFamily: "Instrument Serif" }}>Call a Chef</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 96, lineHeight: 1.02, fontFamily: "Instrument Serif", letterSpacing: -2 }}>
            {parts.length === 2 ? (
              <>
                <span>{parts[0]}</span>
                <span style={{ color: "#C2410C", fontStyle: "italic" }}>{accentWord}</span>
                <span>{parts[1]}</span>
              </>
            ) : (
              <span>{title}</span>
            )}
          </div>
          <div style={{ fontSize: 28, color: "#57534E" }}>Private chefs who cook in your home · Nairobi</div>
        </div>
        {photoUri && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUri} alt="" width={480} height={630} style={{ objectFit: "cover" }} />
        )}
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Instrument Serif", data: font, style: "normal", weight: 400 }] },
  );
}
