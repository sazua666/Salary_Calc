"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import type { CalculationInput, CalculationResult } from "@/tax/engine/types";
import { Segmented } from "./fields";
import { PayBreakdown } from "./PayBreakdown";
import { SaveCalculation } from "./SaveCalculation";
import { ShareLink } from "./ShareLink";

type Schedule = "monthly" | "biweekly";

export function ResultPanel({ input, result, ruleId, symbol, schedule, onSchedule, format, pfMissing, signedIn, loginHref }: {
  input?: CalculationInput; result: CalculationResult | null; ruleId: string; symbol: string;
  schedule: Schedule; onSchedule?: (schedule: Schedule) => void;
  format: (amount: number) => string; pfMissing: boolean; signedIn: boolean; loginHref: string;
}) {
  const perPeriod = result && format(schedule === "monthly" ? result.netMonthly : result.netAnnual / 26)
    + (schedule === "monthly" ? " per month" : " per two weeks");
  const summary = result
    ? "Estimated take-home " + format(result.netAnnual) + " a year, " + perPeriod + "." + (pfMissing ? " Employer PF is still included." : "")
    : "Correct the marked fields to see your result.";
  const inputKey = ruleId + JSON.stringify(input);
  const [whole, decimals] = result ? format(result.netAnnual).split(/(?=\.\d+$)/) : [];

  return (
    <section aria-label="Your result" className="min-w-0 border-t border-border-subtle p-5 sm:p-8 split:row-span-2 split:border-l split:border-t-0 split:p-6 lg:p-8">
      {/* Keeps the result in view while a long form scrolls. */}
      <div className="split:sticky split:top-24">
        <h2 className="label">Estimated take-home, per year</h2>
        <Announcer text={summary} />
        {result && input ? (
          <>
            <div className="@container mb-6">
              <p data-testid="take-home" className="whitespace-nowrap font-display font-medium leading-tight tracking-[-0.03em]"
                style={{ fontSize: `clamp(1rem, ${Math.min(12, 140 / whole.length)}cqi, 3.5rem)` }}>
                {whole}<span className="text-[0.5em] tracking-normal text-text-secondary">{decimals}</span>
              </p>
              <div className="mt-2 grid items-center gap-2 @md:grid-cols-[1fr_13rem]">
                <p className="font-medium">{perPeriod}</p>
                {onSchedule && (
                  <Segmented label="Show take-home per" value={schedule} onChange={onSchedule}
                    options={[{ value: "monthly", content: "Month" }, { value: "biweekly", content: "Two weeks" }]} />
                )}
              </div>
            </div>
            {pfMissing && (
              <p className="mb-5 text-sm text-text-secondary">Employer PF is still included. Enter your PF-eligible wages, or 0 if your CTC has none.</p>
            )}
            <PayBreakdown result={result} symbol={symbol} format={format} />
            <div className="mt-6 space-y-3">
              {signedIn ? <SaveCalculation key={inputKey} input={input} ruleId={ruleId} />
                : <Link href={loginHref} className={buttonClass("tint", "w-full")}>Sign in to save calculations</Link>}
              <ShareLink key={"share" + inputKey} input={input} />
            </div>
          </>
        ) : <p className="mt-4 text-text-secondary">Correct the marked fields to see your result.</p>}
      </div>
    </section>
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
