"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { CalculationResult } from "@/tax/engine/types";

// Every other deduction is PF, Social Security, Medicare or National Insurance.
const colors: Record<string, string> = {
  net: "var(--primary)", tax: "var(--pay-tax)", surcharge: "var(--pay-levy)", cess: "var(--pay-levy)", "professional-tax": "var(--pay-levy)", other: "var(--pay-other)",
};
const colorOf = (id: string) => colors[id] ?? "var(--pay-social)";

/** Splits gross pay into what is kept and each deduction, as a bar and as a table. Pointing at one picks out the other. */
export function PayBreakdown({ result, symbol, format }: { result: CalculationResult; symbol: string; format: (amount: number) => string }) {
  const [active, setActive] = useState<string | null>(null);
  const { grossAnnual, netAnnual, breakdown } = result;
  const parts = [{ id: "net", name: "Take-home", amount: netAnnual }, ...breakdown.filter((line) => line.isDeduction)];
  const share = (amount: number) => (grossAnnual ? (amount / grossAnnual) * 100 : 0);
  const picked = parts.find((part) => part.id === active);
  const shown = picked ?? parts[0];
  const point = (id: string) => ({ onPointerEnter: () => setActive(id), onClick: () => setActive(id) });

  return (
    <div className="@container" onPointerLeave={() => setActive(null)}>
      {netAnnual >= 0 && grossAnnual > 0 && (
        <div aria-hidden="true">
          <div className="flex h-12 gap-0.5">
            {parts.filter((part) => part.amount > 0).map(({ id, amount }) => (
              <span key={id} {...point(id)} style={{ flexGrow: amount, backgroundColor: colorOf(id) }}
                className={cn("@container flex min-w-1 basis-0 items-center overflow-hidden transition-[flex-grow,opacity] duration-200 first:rounded-l last:rounded-r",
                  picked && picked.id !== id && "opacity-30")}>
                {id === "net" && shown.id === "net" && <span className="hidden px-3 text-sm font-semibold text-on-primary @min-[4.5rem]:block">{share(amount).toFixed(1)}%</span>}
              </span>
            ))}
          </div>
          {/* Room for two lines where it can wrap, so the rows below never move under the pointer. */}
          <p className="mt-2 min-h-10 text-sm text-text-secondary @md:min-h-5">
            Of every {symbol}100 you earn, {symbol}{share(shown.amount).toFixed(2)} {shown.id === "net" ? "is yours to keep" : "goes to " + shown.name}.
          </p>
        </div>
      )}
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">Where your gross pay goes in a year</caption>
        <thead className="sr-only"><tr><th scope="col">Part</th><th scope="col">Share of gross pay</th><th scope="col">Amount</th></tr></thead>
        <tbody>
          {parts.map(({ id, name, amount }) => (
            <tr key={id} {...point(id)} className={cn("border-t border-border-subtle transition-colors", picked?.id === id && "bg-elevated")}>
              <th scope="row" className="py-2 pr-2 text-left font-medium wrap-anywhere">
                <span className="flex items-center gap-2.5"><span aria-hidden="true" className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: colorOf(id) }} />{name}</span>
              </th>
              <td className="py-2 text-right text-text-secondary">{share(amount).toFixed(1)}%</td>
              <td className="whitespace-nowrap py-2 pl-3 text-right font-medium">{format(amount)}</td>
            </tr>
          ))}
        </tbody>
        <tbody className="border-t border-border-strong text-text-secondary">
          {breakdown.filter((line) => !line.isDeduction).map(({ id, name, amount }) => (
            <tr key={id}><th scope="row" colSpan={2} className="pt-2 text-left font-normal">{name}</th><td className="whitespace-nowrap pl-3 pt-2 text-right">{format(amount)}</td></tr>
          ))}
          <tr><th scope="row" colSpan={2} className="pt-2 text-left font-normal">Effective income-tax rate</th><td className="pt-2 text-right">{result.effectiveTaxRate.toFixed(2)}%</td></tr>
        </tbody>
      </table>
    </div>
  );
}
