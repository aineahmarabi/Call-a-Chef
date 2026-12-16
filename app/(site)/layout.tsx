import { Suspense } from "react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { BookCta } from "@/components/site/book-cta";
import { GlassSheen } from "@/components/site/glass-sheen";
import { GlassLens } from "@/components/site/glass-lens";
import { ContactProvider } from "@/components/site/contact-context";
import { getContact } from "@/lib/contact";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const contact = await getContact();
  return (
    <ContactProvider value={contact}>
    <div className="site min-h-svh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-paper">
        Skip to content
      </a>
      <GlassLens />
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main id="main">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <WhatsAppFab />
        <BookCta />
        <GlassSheen />
      </Suspense>
    </div>
    </ContactProvider>
  );
}
