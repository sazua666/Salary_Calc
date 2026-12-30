"use client";

import { useActionState } from "react";
import { deleteAccountAction } from "@/app/actions/account";
import { PasswordField } from "@/components/PasswordField";
import { Button } from "@/components/ui/button";

export function DeleteAccount() {
  const [state, action, pending] = useActionState(deleteAccountAction, {});
  return (
    <form action={action} className="max-w-md space-y-4">
      <PasswordField label="Enter your password to confirm" />
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      <Button type="submit" variant="outline" className="text-critical" disabled={pending}>{pending ? "Deleting…" : "Delete my account"}</Button>
    </form>
  );
}
