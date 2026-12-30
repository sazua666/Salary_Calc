import "server-only";
import { z } from "zod";
import { passwordPattern } from "@/lib/password";

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const newPasswordSchema = z.string().regex(new RegExp("^" + passwordPattern + "$", "u"));
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const registrationSchema = z.object({ email: emailSchema, password: newPasswordSchema });
export const linkTokenSchema = z.string().regex(/^[\w-]{20,200}$/);
