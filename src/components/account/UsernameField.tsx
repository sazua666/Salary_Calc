import { useId } from "react";
import { usernameHint, usernamePattern } from "@/lib/username";

export function UsernameField({ current }: { current?: string | null }) {
  const help = useId();
  return (
    <div>
      <label className="block text-sm font-semibold">
        Username
        <input className="field mt-2" name="username" required pattern={usernamePattern} maxLength={30} defaultValue={current ?? undefined}
          title={usernameHint} autoComplete="nickname" autoCapitalize="none" spellCheck={false} aria-describedby={help} />
      </label>
      <p id={help} className="mt-2 text-sm text-text-secondary">{usernameHint}</p>
    </div>
  );
}
