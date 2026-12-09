import { ContactForm } from "@/components/site/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { pageMeta } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { getContact } from "@/lib/contact";
import { telHref, waHref } from "@/lib/contact-types";
import { toLocalDisplay } from "@/lib/phone";

export const metadata = pageMeta({ title: "Contact — Call a Chef", description: "Call, WhatsApp or message us to plan your meal.", path: "/contact" });

export default async function Page() {
  const contact = await getContact();
  const wa = waHref(contact.whatsappNumber, "Hi Call a Chef!");
  const tel = telHref(contact.phone);
  // Only what is filled in under Admin > Settings is listed.
  const rows: (readonly [string, string, string, boolean])[] = [
    ...(wa ? ([["WhatsApp", "Message us", wa, true]] as const) : []),
    ...(tel ? ([["Call", toLocalDisplay(contact.phone), tel, false]] as const) : []),
    ...(contact.email ? ([["Email", contact.email, `mailto:${contact.email}`, false]] as const) : []),
  ];
  return (
    <>
      <PageHero crumb="Contact" path="/contact" title={<>Let&rsquo;s plan your <em>meal</em>.</>} lead={wa ? "The fastest way to reach us is WhatsApp. Or send a message and we'll get back to you." : "Send us a message and we'll get back to you."} />
      <section aria-label="Get in touch" className="mx-auto max-w-300 px-6 py-8 md:px-10 md:py-12">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-6">
            <ul>
              {rows.map(([label, value, href, ext]) => (
                <li key={label} className="border-t border-line last:border-b">
                  <a href={href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex min-h-16 items-center justify-between gap-4 py-2.5">
                    <span>
                      <span className="chapter block">{label}</span>
                      <span className="mt-0.5 block text-xl font-semibold leading-tight md:text-2xl">{value}</span>
                    </span>
                    <span aria-hidden className="text-xl text-ink-2 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink">→</span>
                  </a>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-3 text-ink-2">
              <div>
                <dt className="chapter">Service area</dt>
                <dd className="mt-1">{contact.serviceArea || siteConfig.serviceArea}</dd>
              </div>
              {(siteConfig.hours || siteConfig.showUnconfirmed) && (
                <div>
                  <dt className="chapter">Hours</dt>
                  <dd className="mt-1">{siteConfig.hours ?? "[CLIENT TO CONFIRM]"}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="mt-10 lg:col-span-5 lg:col-start-8 lg:mt-0">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
