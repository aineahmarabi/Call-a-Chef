"use client";

import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { siteConfig } from "@/lib/site-config";
import { SOCIAL_LABEL } from "@/lib/contact-types";
import { toE164, toLocalDisplay } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Card, errMsg, Loading, PageHeader } from "./common";
import { PasscodeCard } from "./passcode-card";

const SOCIALS = Object.keys(SOCIAL_LABEL) as (keyof typeof SOCIAL_LABEL)[];

/** "" stays blank (hidden on the site); a bare address like instagram.com/x gets https:// added. */
function link(v: FormDataEntryValue | null): string {
  const t = String(v ?? "").trim();
  if (!t) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
}

export function SettingsView() {
  const settings = useQuery(api.settings.get);
  const save = useMutation(api.settings.update);
  if (settings === undefined) return <Loading />;

  return (
    <>
      <PageHeader title="Settings" />
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const phones: Record<"whatsappNumber" | "phone", string> = { whatsappNumber: "", phone: "" };
          for (const [key, label] of [["whatsappNumber", "WhatsApp number"], ["phone", "Call number"]] as const) {
            const raw = String(fd.get(key) ?? "").trim();
            if (!raw) continue;
            const e164 = toE164(raw);
            if (!e164) {
              toast.error(`${label}: enter a valid Kenyan mobile number, e.g. 0712 345 678.`);
              return;
            }
            phones[key] = e164;
          }
          try {
            await save({
              businessName: String(fd.get("businessName")),
              serviceArea: String(fd.get("serviceArea")),
              pdfHeader: String(fd.get("pdfHeader")),
              whatsappNumber: phones.whatsappNumber,
              phone: phones.phone,
              email: String(fd.get("email") ?? "").trim(),
              instagram: link(fd.get("instagram")),
              facebook: link(fd.get("facebook")),
              tiktok: link(fd.get("tiktok")),
              linkedin: link(fd.get("linkedin")),
              x: link(fd.get("x")),
              youtube: link(fd.get("youtube")),
            });
            toast.success("Settings saved. The website updates within a few minutes.");
          } catch (err) {
            toast.error(errMsg(err));
          }
        }}
      >
        <Card title="Business details">
          <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            <Field label="Business name" htmlFor="s-name" tone="admin"><Input tone="admin" id="s-name" name="businessName" defaultValue={settings?.businessName ?? siteConfig.name} required /></Field>
            <Field label="Service area" htmlFor="s-area" tone="admin"><Input tone="admin" id="s-area" name="serviceArea" defaultValue={settings?.serviceArea ?? siteConfig.serviceArea} required /></Field>
            <Field label="Currency" htmlFor="s-cur" tone="admin"><Input tone="admin" id="s-cur" value="KES (whole shillings)" disabled readOnly /></Field>
            <Field label="PDF header line" htmlFor="s-pdf" tone="admin" className="max-w-xs"><Input tone="admin" id="s-pdf" name="pdfHeader" defaultValue={settings?.pdfHeader ?? siteConfig.tagline} required /></Field>
          </div>
        </Card>

        <Card title="Contact and social links">
          <p className="mb-3 text-sm text-admin-muted">Shown on the website. Leave a box empty and it disappears from the site.</p>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            <Field label="WhatsApp number" htmlFor="s-wa" tone="admin" hint="e.g. 0712 345 678"><Input tone="admin" id="s-wa" name="whatsappNumber" inputMode="tel" defaultValue={settings?.whatsappNumber ? toLocalDisplay(settings.whatsappNumber) : ""} /></Field>
            <Field label="Call number" htmlFor="s-phone" tone="admin" hint="e.g. 0712 345 678"><Input tone="admin" id="s-phone" name="phone" inputMode="tel" defaultValue={settings?.phone ? toLocalDisplay(settings.phone) : ""} /></Field>
            <Field label="Email" htmlFor="s-email" tone="admin"><Input tone="admin" id="s-email" name="email" type="email" defaultValue={settings?.email ?? ""} /></Field>
            <span className="max-sm:hidden" aria-hidden />
            {SOCIALS.map((k) => (
              <Field key={k} label={SOCIAL_LABEL[k]} htmlFor={`s-${k}`} tone="admin"><Input tone="admin" id={`s-${k}`} name={k} inputMode="url" placeholder="https://" defaultValue={settings?.[k] ?? ""} /></Field>
            ))}
          </div>
        </Card>

        <Button type="submit" variant="admin">Save settings</Button>
      </form>
      <div className="mt-4"><PasscodeCard /></div>
    </>
  );
}
