"use client";

import { useActionState } from "react";
import Link from "next/link";
import { confirmEmailAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";

export function LinkForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmEmailAction, {});
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      {state.error && (
        <p role="alert" className="text-sm text-critical">
          {state.error}{" "}
          {state.linkUsed && <Link className="font-semibold underline underline-offset-4" href="/login?mode=register">Create the account again</Link>}
        </p>
      )}
      <Button disabled={pending} type="submit" className="w-full">{pending ? "Please wait…" : "Confirm email"}</Button>
    </form>
  );
}
