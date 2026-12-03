"use client";

import { useState } from "react";
import Link from "next/link";
import { calculateSalary } from "@/tax/engine/calculateSalary";
import { calculationInputSchema, countries, MAX_AMOUNT, profileLabels } from "@/tax/engine/schemas";
import type { Country, TaxProfile, TaxRuleSet } from "@/tax/engine/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SaveCalculation } from "./SaveCalculation";

const presets = {
  india: { flag: "🇮🇳", symbol: "₹", salary: 2400000, step: 100000, max: 10000000 },
  usa: { flag: "🇺🇸", symbol: "$", salary: 120000, step: 5000, max: 1000000 },
  uk: { flag: "🇬🇧", symbol: "£", salary: 80000, step: 1000, max: 500000 },
};
const selectClass = "w-full min-h-11 rounded-lg border border-border-subtle bg-elevated px-3 py-2 text-sm focus-visible:outline-primary";
const labelClass = "block text-xs font-bold uppercase tracking-widest text-text-secondary mb-2";

export function CustomSalaryCalculator({ rules, signedIn, quick }: { rules: TaxRuleSet[]; signedIn: boolean; quick: boolean }) {
  const [country, setCountry] = useState(rules[0].country);
  const [taxYear, setTaxYear] = useState(rules[0].taxYear);
  const [profile, setProfile] = useState<TaxProfile>(countries[rules[0].country].profiles[0]);
  const [salary, setSalary] = useState(String(presets[rules[0].country].salary));
  const [bonus, setBonus] = useState("");
  const [deductions, setDeductions] = useState("");
  const [paySchedule, setPaySchedule] = useState("monthly");
  const [salaryBasis, setSalaryBasis] = useState<"gross" | "ctc">("gross");
  const [annualWages, setAnnualWages] = useState("");
  const [capped, setCapped] = useState(true);

  const cfg = countries[country];
  const preset = presets[country];
  const yearRules = rules.filter((rule) => rule.country === country);
  const selected = yearRules.find((rule) => rule.taxYear === taxYear) ?? yearRules[0];
  const parsed = calculationInputSchema.safeParse({
    country, taxYear: selected.taxYear, profile, salary: Number(salary), bonus: Number(bonus),
    additionalDeductions: Number(deductions), salaryBasis,
    ...(country === "india" && annualWages ? { pf: { annualWages: Number(annualWages), capped } } : {}),
  });
  const result = parsed.success ? calculateSalary(parsed.data, selected) : null;
  const format = (amount: number) => new Intl.NumberFormat(cfg.locale, {
    style: "currency", currency: cfg.currency, maximumFractionDigits: 2,
  }).format(amount);
  const periodLabel = paySchedule === "monthly" ? "month" : "two weeks";
  const perPeriod = result && (paySchedule === "monthly" ? result.netMonthly : result.netAnnual / 26);
  const takeHomePercent = result?.grossAnnual ? Math.max(0, Math.min(100, (result.netAnnual / result.grossAnnual) * 100)) : 0;
  const payroll = selected.settings.payroll;

  function chooseCountry(next: Country) {
    setCountry(next);
    setTaxYear(rules.find((rule) => rule.country === next)?.taxYear ?? "");
    setProfile(countries[next].profiles[0]);
    setSalary(String(presets[next].salary));
    setBonus("");
    setDeductions("");
    setAnnualWages("");
    setSalaryBasis("gross");
    setCapped(true);
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 md:p-8 lg:col-span-7">
          <h2 className="mb-6 text-2xl font-bold">Calculate your take-home pay</h2>
          <fieldset className="mb-6">
            <legend className={labelClass}>Country</legend>
            <div className="flex flex-wrap gap-2">
              {Object.keys(countries).filter((key): key is Country => rules.some((rule) => rule.country === key)).map((option) => (
                <Button key={option} type="button" aria-pressed={country === option}
                  variant={country === option ? "default" : "outline"} onClick={() => chooseCountry(option)}>
                  {presets[option].flag} {countries[option].label}
                </Button>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label>
              <span className={labelClass}>Tax year</span>
              <select className={selectClass} value={selected.taxYear} onChange={(event) => setTaxYear(event.target.value)}>
                {yearRules.map((rule) => <option key={rule.id}>{rule.taxYear}</option>)}
              </select>
            </label>
            <label>
              <span className={labelClass}>{country === "india" ? "Tax regime" : country === "usa" ? "Filing status" : "Tax region"}</span>
              <select className={selectClass} value={profile} onChange={(event) => setProfile(event.target.value as TaxProfile)}>
                {cfg.profiles.map((option) => <option key={option} value={option}>{profileLabels[option]}</option>)}
              </select>
            </label>

            {country === "india" && (
              <label>
                <span className={labelClass}>Salary basis</span>
                <select className={selectClass} value={salaryBasis} onChange={(event) => setSalaryBasis(event.target.value as "gross" | "ctc")}>
                  <option value="gross">Gross employment income</option>
                  <option value="ctc">Cost to company (CTC)</option>
                </select>
              </label>
            )}
            <MoneyInput label={salaryBasis === "ctc" ? "Annual base CTC" : "Annual base salary"} value={salary} onChange={setSalary} symbol={preset.symbol} />
            {quick && (
              <label className="sm:col-span-2">
                <span className={labelClass}>Adjust base salary</span>
                <input type="range" min={0} max={preset.max} step={preset.step}
                  value={Math.max(0, Math.min(preset.max, Number(salary) || 0))}
                  onChange={(event) => setSalary(event.target.value)} className="w-full cursor-pointer accent-primary" />
              </label>
            )}
            {!quick && (
              <>
                <MoneyInput label="Annual taxable bonus" value={bonus} onChange={setBonus} symbol={preset.symbol} />
                <MoneyInput label="Other annual payroll deductions" value={deductions} onChange={setDeductions} symbol={preset.symbol} />
                <label>
                  <span className={labelClass}>Display take-home by</span>
                  <select className={selectClass} value={paySchedule} onChange={(event) => setPaySchedule(event.target.value)}>
                    <option value="monthly">Month</option>
                    <option value="biweekly">Two weeks</option>
                  </select>
                </label>
              </>
            )}
          </div>

          {payroll.kind === "india" && (
            <details open={salaryBasis === "ctc" || undefined} className="mt-5 border-t border-border-subtle pt-4 text-sm text-text-secondary">
              <summary className="cursor-pointer font-semibold">Provident fund (optional)</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <MoneyInput label="Annual PF-eligible wages" value={annualWages} onChange={setAnnualWages} symbol={preset.symbol} />
                <label className="self-center flex items-center gap-2">
                  <input type="checkbox" checked={capped} onChange={(event) => setCapped(event.target.checked)} className="accent-primary" />
                  Cap PF wages at {format(payroll.pfAnnualCap)}
                </label>
              </div>
              <p className="mt-2 text-xs">For CTC, enter PF-eligible wages to estimate the employer share included in the package.</p>
            </details>
          )}
          {!parsed.success && <p role="alert" className="mt-4 text-sm text-critical">{parsed.error.issues[0].message}</p>}
        </Card>

        <Card className="p-6 md:p-8 lg:col-span-5">
          <h2 className={labelClass}>Estimated take-home</h2>
          {result && perPeriod !== null ? (
            <>
              <p className="mt-3 break-words font-mono text-4xl font-extrabold tracking-tight">{format(result.netAnnual)}</p>
              <p className="mt-1 font-mono text-sm font-bold text-primary">{format(perPeriod)} per {periodLabel}</p>
              <div aria-hidden="true" className="my-6 h-2 overflow-hidden rounded-full bg-border-subtle">
                <div className="h-full bg-primary transition-all" style={{ width: takeHomePercent + "%" }} />
              </div>
              <dl className="space-y-2 text-sm">
                {result.breakdown.map((line) => (
                  <div key={line.id} className="flex justify-between gap-4">
                    <dt className="text-text-secondary">{line.name}</dt>
                    <dd className={"whitespace-nowrap font-mono " + (line.isDeduction ? "text-warning" : "")}>{format(line.amount)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 pt-2">
                  <dt className="text-text-secondary">Effective income-tax rate</dt>
                  <dd className="font-mono">{result.effectiveTaxRate.toFixed(2)}%</dd>
                </div>
              </dl>
              {parsed.success && (
                <div className="mt-6 border-t border-border-subtle pt-4">
                  {signedIn
                    ? <SaveCalculation key={selected.id + JSON.stringify(parsed.data)} input={parsed.data} ruleId={selected.id} />
                    : <Link className="text-sm font-bold text-primary hover:underline" href={quick ? "/login?next=/" : "/login?next=/salary-calculator"}>Sign in to save calculations</Link>}
                </div>
              )}
            </>
          ) : <p className="mt-4 text-sm text-text-secondary">Update the inputs to see your result.</p>}
        </Card>
      </div>

      <Card className="flex flex-wrap justify-between gap-3 p-5 text-sm">
        <div>
          <h3 className="font-bold">{selected.taxYear} · Rules version {selected.version}</h3>
          <p className="mt-1 text-text-secondary">
            {country === "india" ? "Salary-only estimate for a resident under 60. Includes standard deduction, rebate and cess."
              : country === "usa" ? "US federal income tax and FICA. For joint estimates, use one earner’s wages."
              : "Employment income tax and annualised employee National Insurance."}
          </p>
        </div>
        <a href={selected.sourceUrl} target="_blank" rel="noreferrer" className="font-bold text-secondary hover:underline">{selected.sourceName} ↗</a>
      </Card>
      <Card className="p-5 text-sm">
        <details>
          <summary className="cursor-pointer font-bold">Income-tax bands and allowance</summary>
          <p className="mb-3 mt-3 text-text-secondary">
            {format(selected.settings.profiles[profile]?.allowance ?? 0)} standard allowance or deduction before any taper. Rates apply to the taxable income within each band.
          </p>
          <dl className="space-y-1 font-mono">
            {selected.brackets[profile]?.map((band) => (
              <div key={band.min} className="flex justify-between gap-4">
                <dt>{band.max === null ? "Over " + format(band.min) : format(band.min) + " – " + format(band.max)}</dt>
                <dd>{new Intl.NumberFormat(cfg.locale, { style: "percent", maximumFractionDigits: 4 }).format(band.rate)}</dd>
              </div>
            ))}
          </dl>
        </details>
      </Card>
    </div>
  );
}

function MoneyInput({ label, symbol, value, onChange }: { label: string; symbol: string; value: string; onChange: (value: string) => void }) {
  return (
    <label>
      <span className={labelClass}>{label}</span>
      <span className="relative block">
        <span aria-hidden="true" className="absolute inset-y-0 left-3 flex items-center font-mono text-primary">{symbol}</span>
        <input type="number" inputMode="decimal" min={0} max={MAX_AMOUNT} step="0.01" value={value}
          onChange={(event) => onChange(event.target.value)} className={selectClass + " pl-8 font-mono"} />
      </span>
    </label>
  );
}
