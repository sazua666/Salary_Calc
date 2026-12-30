import { useId } from "react";

export function PasswordField({ label, name = "password", isNew = false, hint = isNew }: { label: string; name?: string; isNew?: boolean; hint?: boolean }) {
  const help = useId();
  return (
    <div>
      <label className="block text-sm font-semibold">
        {label}
        <input className="field mt-2" type="password" name={name} required minLength={isNew ? 12 : 1} maxLength={isNew ? 72 : 128}
          autoComplete={isNew ? "new-password" : "current-password"} aria-describedby={hint ? help : undefined} />
      </label>
      {hint && <p id={help} className="mt-2 text-sm text-text-secondary">Use 12 to 72 characters.</p>}
    </div>
  );
}
