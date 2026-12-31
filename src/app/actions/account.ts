"use server";

import { isAuthApiError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, isDuplicate } from "@/lib/server/db";
import { loginDestination } from "@/lib/login-destination";
import { passwordHint } from "@/lib/password";
import { cleanUsername, usernameHint } from "@/lib/username";
import { ensureAccount, requireUser } from "@/lib/server/access";
import { emailSchema, linkTokenSchema, loginSchema, newPasswordSchema, registrationSchema } from "@/lib/server/credentials";
import { publicError, RequestError } from "@/lib/server/errors";
import { clientAddress, enforceRateLimit } from "@/lib/server/rate-limit";
import { adminClient, isRefused, oneOffClient, visitorSession } from "@/lib/server/supabase";

/** `sentTo` is the address that was sent a link, or would have been if it had an account. */
export type AccountFormState = { error?: string; sent?: boolean; sentTo?: string; linkUsed?: boolean };

const usernameTaken = { error: "That username is taken. Choose another one." };
const expiredLink = { error: "This link has expired or was already used.", linkUsed: true };

/** Behind a proxy that hides visitor addresses, everyone shares one larger allowance. */
async function limitAddress(scope: string, limit: number, sharedLimit: number, windowSeconds: number) {
  const address = clientAddress(await headers());
  await enforceRateLimit(scope, address, address === "shared" ? sharedLimit : limit, windowSeconds);
}

function failure(error: unknown, event: string): AccountFormState {
  const busy = isAuthApiError(error) && error.status === 429;
  return { error: publicError(busy ? new RequestError(429, "Too many requests. Try again shortly.") : error, event).message };
}

export async function loginAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const parsed = loginSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  const rejected = { error: "Sign-in failed. Check your email and password, or try again later." };
  if (!parsed.success) return rejected;
  try {
    await limitAddress("login-address", 30, 120, 900);
    await enforceRateLimit("login-account", parsed.data.email, 8, 900);
    const { data, error } = await (await visitorSession()).auth.signInWithPassword(parsed.data);
    // Supabase reports this only after the password matched.
    if (error?.code === "email_not_confirmed") return { sentTo: parsed.data.email };
    if (error && isRefused(error)) return rejected;
    if (error) throw error;
    await ensureAccount(data.user);
  } catch (error) {
    if (error instanceof RequestError && error.status === 429) return rejected;
    return failure(error, "account.sign_in");
  }
  redirect(loginDestination(form.get("next")));
}

export async function registerAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const username = cleanUsername(form.get("username"));
  if (!username) return { error: "Choose a valid username. " + usernameHint };
  const parsed = registrationSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter a valid email. " + passwordHint };
  if (form.get("confirmPassword") !== parsed.data.password) return { error: "The passwords do not match." };
  try {
    // Counted apart from registrations, so trying a few taken names does not use those up.
    await limitAddress("username-check", 30, 300, 3600);
    if (await db.user.findUnique({ where: { username }, select: { id: true } })) return usernameTaken;
    await limitAddress("registration", 8, 60, 3600);
    await enforceRateLimit("registration-account", parsed.data.email, 5, 3600);
    const { error } = await oneOffClient().auth.signUp({ ...parsed.data, options: { data: { username } } });
    if (error?.code === "weak_password") return { error: "Choose a password that is harder to guess. " + passwordHint };
    if (error?.code === "email_address_invalid") return { error: "Enter an email address that can receive mail." };
    // Respond identically for a new or already-registered email.
    if (error && error.code !== "user_already_exists" && error.code !== "email_exists") throw error;
  } catch (error) {
    return failure(error, "account.register");
  }
  return { sentTo: parsed.data.email };
}

export async function resendConfirmationAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid email." };
  try {
    await limitAddress("confirm-resend", 8, 60, 3600);
    await enforceRateLimit("confirm-resend-account", email.data, 5, 3600);
    const { error } = await oneOffClient().auth.resend({ type: "signup", email: email.data });
    if (error) throw error;
  } catch (error) {
    return failure(error, "account.confirm_resend");
  }
  return { sentTo: email.data };
}

export async function requestResetAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid email." };
  try {
    await limitAddress("reset-request", 8, 60, 3600);
    await enforceRateLimit("reset-account", email.data, 3, 3600);
    const { error } = await oneOffClient().auth.resetPasswordForEmail(email.data);
    if (error) throw error;
  } catch (error) {
    return failure(error, "account.reset_request");
  }
  return { sentTo: email.data };
}

/** Confirms the address but does not sign in: only the password's owner should get a session. */
export async function confirmEmailAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const token = linkTokenSchema.safeParse(form.get("token"));
  if (!token.success) return expiredLink;
  try {
    await limitAddress("link-use", 20, 120, 900);
    const client = oneOffClient();
    const { error } = await client.auth.verifyOtp({ token_hash: token.data, type: "email" });
    if (error && isRefused(error)) return expiredLink;
    if (error) throw error;
    await client.auth.signOut({ scope: "local" });
  } catch (error) {
    return failure(error, "account.confirm_email");
  }
  redirect("/login?notice=confirmed");
}

export async function resetPasswordAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const token = linkTokenSchema.safeParse(form.get("token"));
  if (!token.success) return expiredLink;
  // Checked before the link is used, because it works once.
  const password = newPasswordSchema.safeParse(form.get("password"));
  if (!password.success) return { error: passwordHint };
  try {
    await limitAddress("link-use", 20, 120, 900);
    const client = oneOffClient();
    const { error } = await client.auth.verifyOtp({ token_hash: token.data, type: "recovery" });
    if (error && isRefused(error)) return expiredLink;
    if (error) throw error;
    const changed = await client.auth.updateUser({ password: password.data });
    // Signs out every device, including one that knew the old password.
    const ended = await client.auth.signOut({ scope: "global" });
    if (changed.error?.code === "weak_password") return { error: "That password is too easy to guess, and this link is now used.", linkUsed: true };
    if (changed.error && changed.error.code !== "same_password") throw changed.error;
    if (ended.error) throw ended.error;
  } catch (error) {
    return failure(error, "account.reset_password");
  }
  redirect("/login?notice=password");
}

export async function changeUsernameAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  const username = cleanUsername(form.get("username"));
  if (!username) return { error: usernameHint };
  try {
    const user = await requireUser();
    await enforceRateLimit("account-username", user.id, 20, 3600);
    await db.user.update({ where: { id: user.id }, data: { username }, select: { id: true } });
  } catch (error) {
    return isDuplicate(error) ? usernameTaken : failure(error, "account.username");
  }
  revalidatePath("/account");
  return { sent: true };
}

export async function deleteAccountAction(_state: AccountFormState, form: FormData): Promise<AccountFormState> {
  try {
    const user = await requireUser();
    const { authId } = user;
    if (!authId) throw new RequestError(401, "Sign in to continue.");
    await enforceRateLimit("account-delete", user.id, 5, 900);
    const password = loginSchema.shape.password.safeParse(form.get("password"));
    const check = password.success ? await oneOffClient().auth.signInWithPassword({ email: user.email, password: password.data }) : null;
    if (check?.error && !isRefused(check.error)) throw check.error;
    if (check?.data.user?.id !== authId) return { error: "That password is not correct. Your account was not deleted." };
    // Saved calculations go with the account. If Supabase fails, nothing is deleted and the visitor can try again.
    await db.$transaction(async (tx) => {
      await tx.user.deleteMany({ where: { id: user.id } });
      const { error } = await adminClient().auth.admin.deleteUser(authId);
      if (error) throw error;
    }, { timeout: 15000 });
    await (await visitorSession()).auth.signOut({ scope: "local" });
  } catch (error) {
    return failure(error, "account.delete");
  }
  redirect("/login?notice=deleted");
}

export async function logoutAction() {
  await (await visitorSession()).auth.signOut({ scope: "local" });
  redirect("/");
}
