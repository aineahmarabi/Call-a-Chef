import { z } from "zod";
import { toE164 } from "./phone";

/** Shared between the booking form (client) and the Convex mutation (server). */
export const bookingInputSchema = z.object({
  cravings: z.array(z.string().min(1).max(60)).max(10),
  cravingNotes: z.string().max(500).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the date you would like us to cook"),
  eventTime: z.string().min(1, "Pick a time that suits you").max(60),
  area: z.string().min(2, "Tell us the area or estate, so we know where to send the chef").max(120),
  addressNotes: z.string().max(500).optional(),
  guests: z.number().int().min(1, "At least 1 guest").max(50, "For more than 50 guests, please contact us"),
  occasion: z.string().max(80).optional(),
  dietary: z.string().max(500).optional(),
  shoppingMode: z.enum(["we_shop", "client_shops", "discuss"], { message: "Choose how the ingredients will be sourced" }),
  name: z.string().trim().min(2, "Your name please").max(80),
  phone: z
    .string()
    .trim()
    .refine((p) => toE164(p) !== null, "Enter a valid Kenyan mobile, e.g. 0712 345 678"),
  whatsapp: z.boolean(),
  email: z.union([z.literal(""), z.string().email("That email looks off")]).optional(),
  notes: z.string().max(800).optional(),
  /** Honeypot: real users never fill this. */
  website: z.string().max(0).optional(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

export const bookingStepFields: Record<number, (keyof BookingInput)[]> = {
  0: ["cravings", "cravingNotes"],
  1: ["eventDate", "eventTime", "area", "addressNotes", "guests", "occasion", "dietary"],
  2: ["shoppingMode"],
  3: ["name", "phone", "whatsapp", "email", "notes"],
};

/** Contact form. Shared by the form (client) and the Convex mutation (server). */
export const enquiryInputSchema = z.object({
  name: z.string().trim().min(2, "Your name please").max(80),
  phone: z
    .string()
    .trim()
    .refine((p) => toE164(p) !== null, "Enter a valid Kenyan mobile, e.g. 0712 345 678"),
  message: z.string().trim().min(5, "Tell us a little more").max(1000),
  craving: z.string().trim().max(120).optional(),
  /** Honeypot: real users never fill this. */
  website: z.string().max(0).optional(),
});

export type EnquiryInput = z.infer<typeof enquiryInputSchema>;
