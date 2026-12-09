import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/lib/site-config";

// Self-hosted (SIL OFL, see app/fonts/OFL.txt): builds never depend on Google.
// adjustFontFallback keeps the fallback font metrics-matched so there is no layout shift.
const geist = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});
const geistMono = localFont({
  src: "./fonts/geist-mono-latin-wght-normal.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

// Admin only: runs before first paint so a dark-mode admin never sees a light flash. The public site is always light.
const THEME_INIT = `try{if(location.pathname.indexOf("/admin")===0){var t=localStorage.getItem("cac-admin-theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}}catch(e){}`;

export const viewport: Viewport = { themeColor: "#F1F1F1" };

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Call a Chef — Your cravings. Our chefs. Your home.",
  description:
    "Call a Chef is an on-demand professional culinary service that brings qualified chefs to your home, office or chosen venue in Nairobi. Not food delivery. You pay for the cooking, not a food mark-up.",
  applicationName: "Call a Chef",
  keywords: ["private chef Nairobi", "chef at home", "personal chef Kenya", "Swahili cuisine", "Coastal cuisine", "corporate dining", "on-demand chef"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-KE" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {children}
      </body>
    </html>
  );
}
