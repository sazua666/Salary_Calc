"use client";

import { useActionState } from "react";
import Link from "next/link";
import { confirmEmailAction, resetPasswordAction } from "@/app/actions/account";
import { PasswordField } from "./PasswordField";
import { Button, buttonClass } from "@/components/ui/button";

export function LinkForm({ recovery, token }: { recovery: boolean; token: string }) {
  const [state, action, pending] = useActionState(recovery ? resetPasswordAction : confirmEmailAction, {});
  if (state.linkUsed) {
    return (
      <>
        <p role="alert" className="note mb-5 p-4">
          {state.error} {!recovery && "If you already confirmed your email, just sign in. If not, sign in and we will offer to send a new link."}
        </p>
        <Link className={buttonClass("default", "w-full")} href={recovery ? "/login?mode=reset" : "/login"}>{recovery ? "Request a new reset link" : "Go to sign in"}</Link>
      </>
    );
  }
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      {recovery && <PasswordField label="New password" isNew />}
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      <Button disabled={pending} type="submit" className="w-full">{pending ? "Please wait…" : recovery ? "Save new password" : "Confirm email"}</Button>
    </form>
  );
}
