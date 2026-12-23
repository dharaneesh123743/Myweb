import { z } from "zod";
import { BUDGETS } from "./constants";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  company: z.string().trim().max(120, "Company is too long.").optional().or(z.literal("")),
  budget: z.enum(BUDGETS).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Tell me a little more (at least 10 characters).")
    .max(5000, "Message is too long (5000 characters max)."),
  // Honeypot: real users never see or fill this field. It is NOT validated here (a browser autofill must not
  // turn a valid message into an error); the API route silently drops submissions where it is filled.
  contact_hp: z.string().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
