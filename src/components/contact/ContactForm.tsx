"use client";

import { useActionState } from "react";
import { contactAction } from "@/app/actions/contact";
import { submitInPlace } from "@/components/account/submit-in-place";
import { Button } from "@/components/ui/button";

const focusMessage = (message: HTMLParagraphElement | null) => message?.focus();

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, {});
  if (state.sentFrom) {
    return (
      <p ref={focusMessage} tabIndex={-1} className="note break-words p-4 outline-none">
        Thank you, your message was sent. Any reply will go to <strong className="font-semibold">{state.sentFrom}</strong>.
      </p>
    );
  }
  return (
    <form action={action} onSubmit={submitInPlace(action)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Name
          <input className="field mt-2 font-normal" name="name" autoComplete="name" required maxLength={70} />
        </label>
        <label className="block text-sm font-semibold">
          Email address
          <input className="field mt-2 font-normal" type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
      </div>
      <div>
        <label className="block text-sm font-semibold">
          Message
          <textarea className="field mt-2 font-normal" name="message" rows={7} required minLength={10} maxLength={2000} aria-describedby="message-hint" />
        </label>
        <p id="message-hint" className="mt-1 text-sm text-text-secondary">Please leave out passwords, bank details and tax ID numbers.</p>
      </div>
      {state.error && <p role="alert" className="text-sm text-critical">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">{pending ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
