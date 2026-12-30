"use client";

import { useActionState } from "react";
import Link from "next/link";
import { confirmEmailAction, resetPasswordAction } from "@/app/actions/account";
import { PasswordField } from "@/components/PasswordField";
import { Button } from "@/components/ui/button";

export function LinkForm({ recovery, token }: { recovery: boolean; token: string }) {
  const [state, action, pending] = useActionState(recovery ? resetPasswordAction : confirmEmailAction, {});
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      {recovery && <PasswordField label="New password" isNew />}
      {state.error && (
        <p role="alert" className="text-sm text-critical">
          {state.error}{" "}
          {state.linkUsed && <Link className="font-semibold underline underline-offset-4" href={"/login?mode=" + (recovery ? "reset" : "register")}>{recovery ? "Request a new reset link" : "Create the account again"}</Link>}
        </p>
      )}
      <Button disabled={pending} type="submit" className="w-full">{pending ? "Please wait…" : recovery ? "Save new password" : "Confirm email"}</Button>
    </form>
  );
}
