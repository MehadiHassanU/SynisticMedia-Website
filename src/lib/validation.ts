import { z } from "zod";

/** Shared lead schema — mirrored server-side in the Edge Function. */
export const leadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email("Please enter a valid email address")),
  daycareName: z.string().trim().min(2, "Please enter your center's name").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s().-]{0,20}$/, "Please check the phone number")
    .optional()
    .default(""),
  message: z.string().trim().max(2000).optional().default(""),
  step: z.enum(["you", "center", "goal"], { message: "Please choose an option" }),
  website: z.string().max(200).optional().default(""),
  formStartedAt: z.number().optional(),
  turnstileToken: z.string().optional().default(""),
});

export type LeadPayload = z.infer<typeof leadSchema>;

/** Bots submit instantly; humans need >2.5s to read and type. */
export function isTooFast(startedAt: number | undefined, now: number = Date.now()): boolean {
  if (!startedAt || Number.isNaN(startedAt)) return false;
  return now - startedAt < 2500;
}
