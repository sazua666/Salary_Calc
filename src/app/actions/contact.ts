"use server";

import { z } from "zod";
import { emailSchema } from "@/lib/server/credentials";
import { publicError } from "@/lib/server/errors";
import { enforceRateLimit, limitAddress } from "@/lib/server/rate-limit";

export type ContactFormState = { error?: string; sentFrom?: string };

const contactSchema = z.object({
  name: z.string().trim().max(70).regex(/^\P{Cc}+$/u),
  email: emailSchema,
  // Forms send each line break as two characters, which would count against the limit.
  message: z.string().transform((text) => text.replaceAll("\r\n", "\n").trim()).pipe(z.string().min(10).max(2000)),
});

/** Emails the message to CONTACT_EMAIL. It is not stored, and the address is never shown to visitors. */
export async function contactAction(_state: ContactFormState, form: FormData): Promise<ContactFormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter your name, a valid email and a message of 10 to 2,000 characters." };
  const { name, email, message } = parsed.data;
  try {
    await limitAddress("contact", 5, 20, 3600);
    // Keeps most of the daily email allowance for sign-up and password emails.
    await enforceRateLimit("contact-total", "all", 50, 86400);
    const { BREVO_API_KEY: key, CONTACT_EMAIL: owner } = process.env;
    if (!key || !owner) throw new Error("BREVO_API_KEY and CONTACT_EMAIL are required");
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        sender: { name: "SalaryCalc contact form", email: owner }, to: [{ email: owner }], replyTo: { name, email },
        subject: "SalaryCalc message from " + name, textContent: message + "\n\nFrom: " + name + "\nEmail: " + email,
      }),
      signal: AbortSignal.timeout(10000),
    });
    // The log keeps only the error name, so the status goes there.
    if (!response.ok) throw Object.assign(new Error(), { name: "BrevoError" + response.status });
  } catch (error) {
    return { error: publicError(error, "contact.send").message };
  }
  return { sentFrom: email };
}
