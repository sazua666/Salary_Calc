"use client";

import { useId, useState, type ReactNode } from "react";
import { MAX_AMOUNT } from "@/tax/engine/schemas";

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

export function MoneyField({ label, symbol, value, onChange, error, children }: {
  label: string; symbol: string; value: string; onChange: (value: string) => void; error?: string; children?: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <span className="relative block">
        <span aria-hidden="true" className="absolute inset-y-0 left-4 flex items-center font-semibold text-primary">{symbol}</span>
        <input id={id} type="number" inputMode="decimal" min={0} max={MAX_AMOUNT} step="0.01" value={value}
          onChange={(event) => onChange(event.target.value)} aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined}
          className="field pl-10 tabular-nums" />
      </span>
      {error && <p id={id + "-error"} role="alert" className="mt-1.5 text-sm text-critical">{error}</p>}
      {children}
    </div>
  );
}

/** An optional section that remembers whether it is open. `force` opens it when it holds something that needs attention. */
export function OptionalSection({ title, startOpen, force, children }: { title: string; startOpen: boolean; force: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <details open={open || force} onToggle={(event) => setOpen(event.currentTarget.open)} className="border-t border-border-subtle first-of-type:mt-6 open:pb-4">
      <summary className="py-3 font-medium text-text-secondary">{title}</summary>
      {children}
    </details>
  );
}
