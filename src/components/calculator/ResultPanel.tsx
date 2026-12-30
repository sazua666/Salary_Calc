"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChartColumn, ChevronRight, Info, TriangleAlert, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CalculationInput, CalculationResult } from "@/tax/engine/types";
import { SaveCalculation } from "./SaveCalculation";
import { ShareLink } from "./ShareLink";

export function ResultPanel({ input, result, ruleId, schedule, format, pfMissing, signedIn, loginHref }: {
  input?: CalculationInput; result: CalculationResult | null; ruleId: string; schedule: "monthly" | "biweekly";
  format: (amount: number) => string; pfMissing: boolean; signedIn: boolean; loginHref: string;
}) {
  const perPeriod = result && format(schedule === "monthly" ? result.netMonthly : result.netAnnual / 26)
    + (schedule === "monthly" ? " per month" : " per two weeks");
  const summary = result
    ? "Estimated take-home " + format(result.netAnnual) + " a year, " + perPeriod + "." + (pfMissing ? " Probably too high: employer PF has not been removed." : "")
    : "Correct the marked fields to see your result.";
  const inputKey = ruleId + JSON.stringify(input);

  return (
    <Card className="glow-card p-5 sm:p-7 lg:col-span-5">
      {/* Keeps the result in view while a long form scrolls. */}
      <div className="lg:sticky lg:top-24">
        <div className="flex items-center gap-4">
          <span className="icon-badge"><TrendingUp size={24} aria-hidden="true" /></span>
          <h2 className="label mb-0">Estimated take-home</h2>
        </div>
        <Announcer text={summary} />
        {result && input ? (
          <>
            <div className="mt-3 [container-type:inline-size]">
              <p data-testid="take-home" className="break-words text-[clamp(1.5rem,11.5cqi,3.25rem)] font-bold leading-tight tabular-nums">{format(result.netAnnual)}</p>
            </div>
            <p className="tint-panel mt-3 flex min-h-11 items-center gap-3 px-4 py-2 font-semibold tabular-nums">
              <ChartColumn size={22} aria-hidden="true" className="shrink-0" /> {perPeriod}
            </p>
            {pfMissing && (
              <p className="mt-4 flex gap-3 rounded-xl border border-warning p-3 text-sm">
                <TriangleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
                <span>
                  <strong>This is probably too high.</strong> CTC usually includes employer PF, which has not been removed.
                  Enter your PF-eligible wages, or 0 if your CTC has no employer PF.
                </span>
              </p>
            )}
            <dl className="my-5 space-y-3.5 border-y border-border-subtle py-5">
              {result.breakdown.map((line) => (
                <div key={line.id} className="flex justify-between gap-4">
                  <dt className="text-text-secondary">{line.name}</dt>
                  <dd className={"whitespace-nowrap font-medium tabular-nums" + (line.isDeduction ? " text-warning" : "")}>{format(line.amount)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Effective income-tax rate</dt>
                <dd className="font-medium tabular-nums">{result.effectiveTaxRate.toFixed(2)}%</dd>
              </div>
            </dl>
            <div className="space-y-3">
              {signedIn ? <SaveCalculation key={inputKey} input={input} ruleId={ruleId} /> : (
                <Link href={loginHref} className="tint-panel flex min-h-14 items-center gap-3 px-4 font-semibold transition-[filter] hover:brightness-110">
                  <Info size={24} aria-hidden="true" /> Sign in to save calculations <ChevronRight size={20} aria-hidden="true" className="ml-auto" />
                </Link>
              )}
              <ShareLink key={"share" + inputKey} input={input} />
            </div>
          </>
        ) : <p className="mt-4 text-text-secondary">Correct the marked fields to see your result.</p>}
      </div>
    </Card>
  );
}

/** Reads out a new result once typing pauses, instead of on every key press. Stays silent on page load. */
function Announcer({ text }: { text: string }) {
  const [announced, setAnnounced] = useState("");
  const previous = useRef(text);
  useEffect(() => {
    if (text === previous.current) return;
    const timer = setTimeout(() => {
      previous.current = text;
      setAnnounced(text);
    }, 700);
    return () => clearTimeout(timer);
  }, [text]);
  return <p role="status" className="sr-only">{announced}</p>;
}
