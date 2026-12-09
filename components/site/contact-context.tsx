"use client";

import { createContext, useContext } from "react";
import { EMPTY_CONTACT, type Contact } from "@/lib/contact-types";

const Ctx = createContext<Contact>(EMPTY_CONTACT);

/** Gives the client components (header, footer, WhatsApp button, booking form) the contact details from Settings. */
export function ContactProvider({ value, children }: { value: Contact; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useContact = () => useContext(Ctx);
