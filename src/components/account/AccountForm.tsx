"use client";

import { useActionState, type FormEvent } from "react";
import Link from "next/link";
import { loginAction, registerAction, requestResetAction } from "@/app/actions/account";
import { EmailSent } from "./EmailSent";
import { PasswordField } from "./PasswordField";
import { submitInPlace } from "./submit-in-place";
import { UsernameField } from "./UsernameField";
import { Button } from "@/components/ui/button";

export type AccountFormMode = "login" | "register" | "reset";

const modes = {
  login: {
    action: loginAction, submit: "Sign in", title: "Sign in", intro: "Save and compare your salary estimates across tax years.",
    sentTitle: "Confirm your email first", sentIntro: "Your password is correct, but this address is not confirmed yet.",
  },
  register: {
    action: registerAction, submit: "Create account", title: "Create an account", intro: "Save and compare your salary estimates across tax years.",
    sentTitle: "Check your email", sentIntro: "Confirm your address to finish creating your account.",
  },
  reset: {
    action: requestResetAction, submit: "Send reset link", title: "Reset your password", intro: "Enter your email and we will send you a link to choose a new password.",
    sentTitle: "Check your email", sentIntro: "If an account uses this address, a reset link is on its way.",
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
  const { action: submitAction, submit, title, intro, sentTitle, sentIntro } = modes[mode];
  const [state, action, pending] = useActionState(submitAction, {});
  const linkTo = (target: AccountFormMode) => "/login?mode=" + target + "&next=" + encodeURIComponent(destination);
  const linkClass = "inline-flex min-h-11 items-center text-sm font-semibold text-secondary hover:underline";
  if (state.sentTo) return <EmailSent reset={mode === "reset"} title={sentTitle} intro={sentIntro} email={state.sentTo} signInHref={linkTo("login")} />;
  return (
    <>
      <h1 className="text-3xl font-medium tracking-[-0.02em]">{title}</h1>
      <p className="mb-7 mt-2 text-text-secondary">{intro}</p>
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
    </>
  );
}
