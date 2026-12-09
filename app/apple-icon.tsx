import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FAFAF8" }}>
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
          <path d="M5 17a7 7 0 0 1 14 0H5Z" stroke="#141210" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M3 20.5h18" stroke="#141210" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12 8.6V10" stroke="#141210" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="12" cy="6.9" r="1.6" fill="#C2410C" />
        </svg>
      </div>
    ),
    size,
  );
}
