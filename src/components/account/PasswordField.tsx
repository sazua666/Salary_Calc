"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { passwordHint, passwordPattern } from "@/lib/password";

export function PasswordField({ label, name = "password", isNew = false, hint = isNew }: { label: string; name?: string; isNew?: boolean; hint?: boolean }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <div className="relative mt-2">
        {/* Edge adds its own reveal button, which would sit on top of this one. */}
        <input id={id} className="field pr-12 [&::-ms-reveal]:hidden" type={shown ? "text" : "password"} name={name} required
          // No maxLength for a new password: it would cut a longer one without saying so.
          {...(isNew ? { pattern: passwordPattern, title: passwordHint } : { maxLength: 128 })}
          autoComplete={isNew ? "new-password" : "current-password"} autoCapitalize="none" spellCheck={false} aria-describedby={hint ? id + "-hint" : undefined} />
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"} aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-text-secondary hover:text-text-primary">
          <Icon size={18} aria-hidden="true" />
        </button>
      </div>
      {hint && <p id={id + "-hint"} className="mt-2 text-sm text-text-secondary">{passwordHint}</p>}
    </div>
  );
}
