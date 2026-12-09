"use client";

import { useEffect } from "react";

/** Last resort: replaces the root layout, so it carries its own html/body and no app CSS. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en-KE">
      <head>
        <title>Something went wrong — Call a Chef</title>
      </head>
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#FAFAF8", color: "#141210", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 48, margin: 0 }}>Something boiled over.</h1>
          <p style={{ color: "#57534E", margin: "16px 0 32px" }}>An unexpected error occurred. Please try again.</p>
          <button type="button" onClick={reset} style={{ background: "#141210", color: "#FAFAF8", border: 0, borderRadius: 999, padding: "14px 28px", fontSize: 16, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
