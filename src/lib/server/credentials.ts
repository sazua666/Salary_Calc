import "server-only";
import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
/** Supabase Auth hashes with bcrypt, which reads at most 72 bytes. */
export const newPasswordSchema = z.string().min(12).refine((value) => Buffer.byteLength(value) <= 72);
export const passwordHint = "Use a password with 12 to 72 characters.";
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const registrationSchema = z.object({ email: emailSchema, password: newPasswordSchema });
export const linkTokenSchema = z.string().regex(/^[\w-]{20,200}$/);
