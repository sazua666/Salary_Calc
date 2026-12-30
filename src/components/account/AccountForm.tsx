"use client";

import { useActionState, type FormEvent } from "react";
import Link from "next/link";
import { loginAction, registerAction, requestResetAction } from "@/app/actions/account";
import { PasswordField } from "./PasswordField";
import { submitInPlace } from "./submit-in-place";
import { UsernameField } from "./UsernameField";
import { Button } from "@/components/ui/button";

export type AccountFormMode = "login" | "register" | "reset";

const modes = {
  login: { action: loginAction, submit: "Sign in", sent: "" },
  register: {
    action: registerAction, submit: "Create account",
    sent: "Check your email for a link to finish creating your account. If you already have an account with this address, sign in instead.",
  },
  reset: {
    action: requestResetAction, submit: "Send reset link",
    sent: "If an account uses this address, a reset link is on its way. It works once and expires within an hour.",
  },
};

/** The browser then points at the second password and does not send the form. */
function comparePasswords({ currentTarget: form }: FormEvent<HTMLFormElement>) {
  const repeated = form.elements.namedItem("confirmPassword");
  if (repeated instanceof HTMLInputElement) {
    repeated.setCustomValidity(repeated.value === new FormData(form).get("password") ? "" : "The passwords do not match.");
  }
}

export function AccountForm({ mode, destination }: { mode: AccountFormMode; destination: string }) {
  const { action: submitAction, submit, sent } = modes[mode];
  const [state, action, pending] = useActionState(submitAction, {});
  const linkTo = (target: AccountFormMode) => "/login?mode=" + target + "&next=" + encodeURIComponent(destination);
  const linkClass = "inline-flex min-h-11 items-center text-sm font-semibold text-secondary hover:underline";
  if (state.sent) {
    return (
      <div className="space-y-4">
        <p role="status">{sent}</p>
        <p className="text-sm text-text-secondary">Nothing after a few minutes? Check your spam folder.</p>
        <Link className={linkClass} href={linkTo("login")}>Continue to sign in</Link>
      </div>
    );
  }
  return (
    <form action={action} onSubmit={submitInPlace(action)} onInput={comparePasswords} className="space-y-5">
      <input type="hidden" name="next" value={destination} />
      {mode === "register" && <UsernameField />}
      <label className="block text-sm font-semibold">
        Email address
        <input className="field mt-2" type="email" autoComplete="username" name="email" required maxLength={254} />
      </label>
      {mode !== "reset" && <PasswordField label="Password" isNew={mode === "register"} />}
      {mode === "register" && <PasswordField label="Confirm password" name="confirmPassword" isNew hint={false} />}
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      <Button disabled={pending} type="submit" className="w-full">{pending ? "Please wait…" : submit}</Button>
      <div className="flex flex-wrap items-center justify-center gap-x-6">
        {mode !== "login" && <Link className={linkClass} href={linkTo("login")}>Sign in instead</Link>}
        {mode === "login" && <Link className={linkClass} href={linkTo("register")}>Create an account</Link>}
        {mode === "login" && <Link className={linkClass} href={linkTo("reset")}>Forgot your password?</Link>}
      </div>
    </form>
  );
}
