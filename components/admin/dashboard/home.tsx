"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dashboard } from "@/components/admin/dashboard/dashboard";

export function AdminHome() {
  const me = useQuery(api.settings.me);
  const first = (me?.name || me?.email.split("@")[0] || "").split(/\s+/)[0];
  return <Dashboard firstName={first || "there"} />;
}
