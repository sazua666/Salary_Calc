"use client";

import { useId, useState, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { cleanAmount, cursorAfter, groupAmount } from "./amount";

export function SelectField({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="field" value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
    </label>
  );
}

/** A row of equal-width choices, for two or three short options. */
export function Segmented<T extends string>({ label, options, value, onChange, className }: {
  label: string; options: { value: T; content: ReactNode }[]; value: T; onChange: (value: T) => void; className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("grid auto-cols-fr grid-flow-col rounded-md border border-border-strong p-0.5", className)}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          className={cn("flex min-h-10 min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded px-2 text-sm font-medium transition-colors",
            value === option.value ? "bg-primary text-on-primary" : "text-text-secondary hover:bg-elevated hover:text-text-primary")}>
          {option.content}
        </button>
      ))}
    </div>
  );
}

export function MoneyField({ label, symbol, locale, value, onChange, error, placeholder, className }: {
  label: string; symbol: string; locale: string; value: string; onChange: (value: string) => void;
  error?: string; placeholder?: string; className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <span className="relative block">
        <span aria-hidden="true" className="absolute inset-y-0 left-3.5 flex items-center text-text-secondary">{symbol}</span>
        <input id={id} inputMode="decimal" autoComplete="off" value={groupAmount(value, locale)} placeholder={placeholder}
          onChange={({ target, nativeEvent }) => {
            const digits = target.value.slice(0, target.selectionStart ?? undefined).replace(/[^\d.]/g, "").length;
            const next = cleanAmount(target.value);
            // Regrouped here, before React renders, so the cursor does not jump to the end.
            target.value = groupAmount(next, locale);
            // The Delete key in front of a separator removes no digit, so it steps over it.
            const step = next === value && (nativeEvent as InputEvent).inputType === "deleteContentForward" ? 1 : 0;
            const cursor = cursorAfter(target.value, digits) + step;
            target.setSelectionRange(cursor, cursor);
            onChange(next);
          }}
          aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} className="field pl-8" />
      </span>
      {error && (
        <p id={id + "-error"} role="alert" className="mt-1.5 flex gap-1.5 text-sm text-critical">
          <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

/** An optional section that remembers whether it is open. `force` opens it when it holds something that needs attention. */
export function OptionalSection({ title, startOpen, force, children, className }: {
  title: string; startOpen: boolean; force: boolean; children: ReactNode; className?: string;
}) {
  const [open, setOpen] = useState(startOpen);
  return (
    <details open={open || force} onToggle={(event) => setOpen(event.currentTarget.open)} className={cn("border-t border-border-subtle open:pb-5", className)}>
      <summary className="py-3.5 text-sm font-medium">{title}</summary>
      {children}
    </details>
  );
}
