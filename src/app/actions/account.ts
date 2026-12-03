"use server";

import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { Prisma } from "@/generated/prisma/client";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { registrationSchema } from "@/lib/server/credentials";
import { publicError } from "@/lib/server/errors";
import { hashPassword } from "@/lib/server/password";
import { clientAddress, enforceRateLimit } from "@/lib/server/rate-limit";
import { loginDestination } from "@/lib/login-destination";

export type AccountFormState = { error?: string; registered?: boolean };

export async function loginAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirectTo: loginDestination(form.get("next")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") return { error: "Sign-in failed. Check your credentials or try again later." };
      return { error: publicError(error, "account.sign_in").message };
    }
    throw error; // Next.js implements successful redirects by throwing.
  }
  return {};
}

export async function registerAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const parsed = registrationSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and a password with 12 to 128 characters." };
  const { email, password } = parsed.data;
  try {
    const address = clientAddress(await headers());
    await enforceRateLimit("registration", address, address === "shared" ? 60 : 8, 3600);
    const passwordHash = await hashPassword(password);
    await db.user.create({ data: { email, passwordHash }, select: { id: true } });
  } catch (error) {
    // Respond identically for a new or already-registered email.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
      return { error: publicError(error, "account.register").message };
    }
  }
  return { registered: true };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
