"use client";

import { useActionState } from "react";
import { changeUsernameAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { submitInPlace } from "./submit-in-place";
import { UsernameField } from "./UsernameField";

export function UsernameForm({ current }: { current: string | null }) {
  const [state, action, pending] = useActionState(changeUsernameAction, {});
  return (
    <form action={action} onSubmit={submitInPlace(action)} className="max-w-md space-y-4">
      <UsernameField current={current} />
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      {state.sent && !pending && <p role="status" className="text-sm text-text-secondary">Username saved.</p>}
      <Button type="submit" variant="tint" disabled={pending}>{pending ? "Saving…" : "Save username"}</Button>
    </form>
  );
}
