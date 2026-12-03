"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";

export function AccountForm({ register, destination }: { register: boolean; destination: string }) {
  const [state, action, pending] = useActionState(register ? registerAction : loginAction, {});
  const next = "&next=" + encodeURIComponent(destination);
  if (state.registered) {
    return (
      <div className="space-y-4 text-sm">
        <p role="status">If this email was available, your account is ready.</p>
        <Link className="font-semibold text-primary hover:underline" href={"/login?mode=login" + next}>Continue to sign in</Link>
      </div>
    );
  }
  const inputClass = "mt-2 w-full rounded-lg border border-border-subtle bg-elevated p-3 focus-visible:outline-primary";
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={destination} />
      <label className="block text-sm font-semibold">
        Email address
        <input className={inputClass} type="email" autoComplete="username" name="email" required maxLength={254} />
      </label>
      <label className="block text-sm font-semibold">
        Password
        <input className={inputClass} type="password" autoComplete={register ? "new-password" : "current-password"} name="password"
          required minLength={register ? 12 : 1} maxLength={128} aria-describedby={register ? "password-help" : undefined} />
      </label>
      {register && <p id="password-help" className="text-sm text-text-secondary">Use at least 12 characters.</p>}
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      <Button disabled={pending} type="submit" size="lg" className="w-full">
        {pending ? "Please wait…" : register ? "Create account" : "Sign in"}
      </Button>
      <Link className="block text-center text-sm font-semibold text-primary hover:underline" href={"/login?mode=" + (register ? "login" : "register") + next}>
        {register ? "Already have an account? Sign in" : "Create an account"}
      </Link>
    </form>
  );
}
