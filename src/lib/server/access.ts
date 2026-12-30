import "server-only";
import { isAuthSessionMissingError, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { RequestError } from "./errors";
import { isRefused, sessionCookie, visitorSession } from "./supabase";

const account = { id: true, email: true, role: true, authId: true } as const;

/** The app's own record for a Supabase user, created on the first sign-in. */
async function accountFor({ id: authId, email, email_confirmed_at: confirmed }: User) {
  const linked = await db.user.findUnique({ where: { authId }, select: account });
  if (linked) return linked;
  // Only a confirmed address proves that the visitor owns an existing account with the same email.
  if (!email || !confirmed) return null;
  return db.user.upsert({
    where: { email: email.toLowerCase() }, select: account,
    create: { email: email.toLowerCase(), authId }, update: { authId, passwordHash: null },
  });
}

export async function currentUser() {
  if (!(await cookies()).getAll().some(({ name }) => name.startsWith(sessionCookie))) return null;
  // Asks Supabase each time, so a deleted account or a changed password ends the session at once.
  const { data, error } = await (await visitorSession()).auth.getUser();
  if (error && !isAuthSessionMissingError(error) && !isRefused(error)) throw error;
  return data.user ? accountFor(data.user) : null;
}

export async function requirePageUser(path: string) {
  const user = await currentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(path));
  return user;
}

export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) throw new RequestError(401, "Sign in to continue.");
  if (admin && user.role !== "ADMIN") throw new RequestError(403, "Admin access required.");
  return user;
}
