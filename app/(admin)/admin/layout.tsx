import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { AdminShell } from "@/components/admin/shell";

export const metadata: Metadata = { title: "Admin — Call a Chef", robots: { index: false, follow: false } };

/** The admin is a signed-in, client-rendered app: navigations into it are allowed to wait for auth and data. */
export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <AdminShell>{children}</AdminShell>
    </Providers>
  );
}
