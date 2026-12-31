"use client";

import { useActionState } from "react";
import { requestResetAction, resendConfirmationAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { submitInPlace } from "./submit-in-place";

// Moves screen readers and the page to the new instructions.
const focusHeading = (heading: HTMLHeadingElement | null) => heading?.focus();

export function EmailSent({ reset, title, intro, email, signInHref }: { reset: boolean; title: string; intro: string; email: string; signInHref: string }) {
  const [state, action, pending] = useActionState(reset ? requestResetAction : resendConfirmationAction, {});
  return (
    <>
      <h1 ref={focusHeading} tabIndex={-1} className="text-3xl font-medium tracking-[-0.02em] outline-none">{title}</h1>
      <p className="mt-2 text-text-secondary">{intro}</p>
      <ol className="my-6 list-decimal space-y-3 pl-5 marker:font-semibold">
        <li className="pl-2">Open the email sent to <strong className="break-words font-semibold">{email}</strong>.</li>
        <li className="pl-2">Click the link in it. It works once and expires within an hour.</li>
        <li className="pl-2">
          {reset ? "Choose a new password on the page that opens." : <>Press <strong className="font-semibold">Confirm email</strong> on the page that opens, then sign in.</>}
        </li>
      </ol>
      <div className="note space-y-2 p-4 text-sm">
        <p className="font-semibold">No email after a few minutes?</p>
        <p className="text-text-secondary">
          Check your spam folder, or send it again.
          {!reset && " If you already confirmed this address, no email is sent, so sign in instead."}
        </p>
      </div>
      <form action={action} onSubmit={submitInPlace(action)} className="mt-6 space-y-4">
        <input type="hidden" name="email" value={email} />
        <Button type="submit" variant="outline" disabled={pending} className="w-full">{pending ? "Please wait…" : "Send the email again"}</Button>
        {!pending && state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
        {!pending && state.sentTo && <p role="status" className="text-sm">Requested again. Use the link in the newest email, because older links stop working.</p>}
      </form>
      {/* A full page load, so the sign-in form starts again. */}
      <a href={signInHref} className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold text-secondary hover:underline">Go to sign in</a>
    </>
  );
}
