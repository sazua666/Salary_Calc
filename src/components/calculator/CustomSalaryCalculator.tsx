"use client";

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import { decodeCalculation, SHARE_PREFIX } from "@/lib/share-link";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries, MAX_AMOUNT, profileLabels, rentCities, rentCitySchema } from "@/tax/engine/schemas";
import type { Country, TaxProfile, TaxRuleSet } from "@/tax/engine/types";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { MoneyField, OptionalSection, Segmented, SelectField } from "./fields";
import { findStateTax, formFromInput, initialForm, parseForm, presets, type FormState } from "./form-state";
import { ResultPanel } from "./ResultPanel";
import { TaxBands } from "./TaxBands";

type Props = { rules: TaxRuleSet[]; today: string; signedIn: boolean; quick: boolean; country?: Country };

const shortNames: Record<Country, string> = { india: "India", usa: "US", uk: "UK" };

function onHashChange(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
const sharedHash = () => window.location.hash.startsWith(SHARE_PREFIX) ? window.location.hash : "";

export function CustomSalaryCalculator({ rules, today, signedIn, quick, country }: Props) {
  const hash = useSyncExternalStore(onHashChange, sharedHash, () => "");
  const shared = quick ? "" : hash;
  const start = useMemo(() => {
    const input = decodeCalculation(shared);
    const available = input && rules.some((rule) => rule.country === input.country && rule.taxYear === input.taxYear);
    return available ? formFromInput(rules, input, today) : null;
  }, [shared, rules, today]);

  return (
    <>
      {shared && !start && (
        <p role="alert" className="mb-5 rounded-md border border-warning p-4">
          This shared link is incomplete or uses a tax year that is no longer available. The calculator shows example amounts instead.
        </p>
      )}
      {/* A new link starts a fresh form. */}
      <CalculatorForm key={shared} initial={start ?? initialForm(rules, country ?? rules[0].country, today)} rules={rules} today={today} signedIn={signedIn} quick={quick} country={country} />
    </>
  );
}

function CalculatorForm({ initial, rules, today, signedIn, quick, country: pageCountry }: Props & { initial: FormState }) {
  const [form, setForm] = useState(initial);
  const [schedule, setSchedule] = useState<"monthly" | "biweekly">("monthly");
  const [resets, setResets] = useState(0);
  const update = (change: Partial<FormState>) => setForm((current) => ({ ...current, ...change }));

  const { country, profile } = form;
  const cfg = countries[country];
  const { symbol, step, max } = presets[country];
  const yearRules = rules.filter((rule) => rule.country === country);
  const selected = yearRules.find((rule) => rule.taxYear === form.taxYear) ?? yearRules[0];
  const { payroll, profiles } = selected.settings;
  const stateTax = findStateTax(form, selected);
  const rules80C = profiles[profile]?.section80CLimit;
  const hraRules = profiles[profile]?.hra;
  const isCtc = country === "india" && form.salaryBasis === "ctc";
  const parsed = parseForm(form, selected);
  const result = parsed.success ? calculateSalary(parsed.data, selected) : null;
  const currency = (options: Intl.NumberFormatOptions) => {
    const { format } = new Intl.NumberFormat(cfg.locale, { style: "currency", currency: cfg.currency, ...options });
    return (amount: number) => format(amount);
  };
  const format = currency({ maximumFractionDigits: 2 });
  const shortFormat = currency({ notation: "compact" });

  // A combined CTC limit is reported once, under the larger of the two parts.
  const largerPart = Number(form.gratuity) > Number(form.otherNonCash) ? "gratuity" : "otherNonCash";
  function fieldError(field: string, limit: number, part?: string) {
    const issue = parsed.error?.issues.find(({ path }) => path[0] === field && (!part || (path[1] ?? largerPart) === part));
    return issue && issue.message + ". Allowed: " + format(0) + " to " + format(Math.max(0, Math.min(MAX_AMOUNT, limit || 0))) + ".";
  }
  const basePay = Number(form.salary);
  const bonus = Number(form.bonus);
  const sliderValue = Math.max(0, Math.min(max, basePay || 0));
  const pfError = fieldError("pf", basePay);
  const partsLeft = basePay - Number(form.annualWages);
  const cashPay = basePay - (isCtc ? Number(form.gratuity) + Number(form.otherNonCash) : 0);
  const hraFields = [form.hraReceived, form.rentPaid, form.basicPay];
  const hraIncomplete = hraFields.some(Boolean) && !hraFields.every(Boolean);
  const higherRateCities = hraRules && new Intl.ListFormat("en-GB").format(hraRules.higherRateCities.map((city) => rentCities[city]));
  const percent = (rate: number) => new Intl.NumberFormat(cfg.locale, { style: "percent", maximumFractionDigits: 4 }).format(rate);
  const salaryLabel = isCtc ? "Annual base CTC" : "Annual base salary";
  const money = { symbol, locale: cfg.locale };

  /** Puts back the starting values and closes the optional sections, but stays on the chosen country. */
  function reset() {
    setForm(initialForm(rules, country, today));
    setSchedule("monthly");
    setResets(resets + 1);
  }

  return (
    <Card className="grid split:grid-cols-[1.15fr_1fr] split:grid-rows-[1fr_auto]">
      <div className="min-w-0 p-5 sm:p-8 split:p-6 split:pb-2 lg:p-8 lg:pb-2">
        <h2 className="sr-only">Your pay</h2>
        <div className="@container mb-5">
          <div className="flex items-start justify-between">
            <span aria-hidden="true" className="label">Country</span>
            <button type="button" onClick={reset} aria-label="Reset the calculator" className="-my-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary">
              <RotateCcw size={16} aria-hidden="true" className="transition-transform duration-500" style={{ rotate: resets * -360 + "deg" }} /> Reset
            </button>
          </div>
          <Segmented label="Country" value={country} onChange={(option) => setForm(initialForm(rules, option, today))}
            options={(Object.keys(countries) as Country[]).filter((key) => rules.some((rule) => rule.country === key)).map((option) => ({
              value: option,
              // On a country page the heading, rules and questions change with the calculator.
              href: pageCountry && "/salary-calculator/" + option,
              content: (
                <>
                  <Flag country={option} />
                  <span className="@min-[28.5rem]:hidden">{shortNames[option]}</span>
                  <span className="hidden @min-[28.5rem]:inline">{countries[option].label}</span>
                </>
              ),
            }))} />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <MoneyField {...money} label={salaryLabel} value={form.salary} onChange={(salary) => update({ salary })}
            error={fieldError("salary", MAX_AMOUNT - bonus)} className={country === "india" ? undefined : "sm:col-span-2"} />
          {country === "india" && (
            <SelectField label="Salary basis" value={form.salaryBasis} onChange={(value) => update({ salaryBasis: value as "gross" | "ctc" })}>
              <option value="gross">Gross salary</option>
              <option value="ctc">Cost to company (CTC)</option>
            </SelectField>
          )}
          <div className="-mt-2 sm:col-span-2">
            <input type="range" aria-label={"Adjust " + salaryLabel.toLowerCase().replace("ctc", "CTC")} min={0} max={max} step={step}
              value={sliderValue} style={{ "--fill": (sliderValue / max) * 100 + "%" } as CSSProperties} aria-valuetext={format(basePay || 0)}
              onChange={(event) => update({ salary: event.target.value })} className="slider" />
            <p aria-hidden="true" className="flex justify-between text-xs text-text-muted"><span>{symbol}0</span><span>{shortFormat(max)}</span></p>
          </div>
          <SelectField label="Tax year" value={selected.taxYear} onChange={(taxYear) => update({ taxYear })}>
            {yearRules.map((rule) => <option key={rule.id}>{rule.taxYear}</option>)}
          </SelectField>
          <SelectField label={country === "india" ? "Tax regime" : country === "usa" ? "Filing status" : "Tax region"}
            value={profile} onChange={(value) => update({ profile: value as TaxProfile })}>
            {cfg.profiles.map((option) => <option key={option} value={option}>{profileLabels[option]}</option>)}
          </SelectField>
          {selected.professionalTax && (
            <>
              <SelectField label="State you work in" value={stateTax?.state ?? ""} onChange={(state) => update({ state })}
                className={stateTax?.womenSlabs ? undefined : "sm:col-span-2"}>
                <option value="">Select your state</option>
                {selected.professionalTax.map(({ state }) => <option key={state}>{state}</option>)}
              </SelectField>
              {stateTax?.womenSlabs && (
                <label className="flex min-h-11 items-center gap-3 text-text-secondary sm:mt-6 sm:self-start">
                  <input type="checkbox" checked={form.womensRate} onChange={(event) => update({ womensRate: event.target.checked })} className="checkbox" />
                  Use the women’s rate
                </label>
              )}
              <p className="-mt-3 text-sm text-text-secondary sm:col-span-2">
                {!stateTax ? "Adds your state’s professional tax. States without a confirmed rate are not listed."
                  : stateTax.slabs.some(({ tax }) => tax) ? "Professional tax is included, so leave it out of other payroll deductions."
                  : stateTax.state + " has no professional tax."}
                {stateTax?.sourceUrl && (
                  <>
                    {" "}
                    <a href={stateTax.sourceUrl} target="_blank" rel="noreferrer" className="font-medium text-secondary underline underline-offset-4">
                      {stateTax.state} source<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                )}
              </p>
            </>
          )}
          {!quick && (
            <>
              <MoneyField {...money} label="Annual taxable bonus" value={form.bonus} onChange={(value) => update({ bonus: value })} placeholder="0"
                error={fieldError("bonus", MAX_AMOUNT - basePay)} />
              <MoneyField {...money} label="Other annual payroll deductions" value={form.deductions} onChange={(deductions) => update({ deductions })} placeholder="0"
                error={fieldError("additionalDeductions", basePay + bonus)
                  ?? (result && result.netAnnual < 0 ? "Deductions are larger than your pay after tax." : undefined)} />
            </>
          )}
        </div>

        {payroll.kind === "india" && (
          <OptionalSection key={"pf" + resets} className="mt-7" title={isCtc ? "Provident fund and non-cash CTC parts" : "Provident fund (optional)"}
            startOpen={!!form.annualWages} force={isCtc || !!pfError}>
            <div className="grid gap-5 pt-1 sm:grid-cols-2">
              <MoneyField {...money} label="Annual PF-eligible wages" value={form.annualWages} onChange={(annualWages) => update({ annualWages })} error={pfError} />
              <label className="flex min-h-11 items-center gap-3 text-text-secondary sm:mt-6 sm:self-start">
                <input type="checkbox" checked={form.capped} onChange={(event) => update({ capped: event.target.checked })} className="checkbox" />
                Cap PF wages at {format(payroll.pfAnnualCap)}
              </label>
              {isCtc && (
                <>
                  <MoneyField {...money} label="Annual gratuity in CTC" value={form.gratuity} onChange={(gratuity) => update({ gratuity })} placeholder="0"
                    error={fieldError("ctcParts", partsLeft - Number(form.otherNonCash), "gratuity")} />
                  <MoneyField {...money} label="Other non-cash parts" value={form.otherNonCash} onChange={(otherNonCash) => update({ otherNonCash })} placeholder="0"
                    error={fieldError("ctcParts", partsLeft - Number(form.gratuity), "otherNonCash")} />
                </>
              )}
            </div>
            {isCtc && (
              <p className="mt-3 text-sm text-text-secondary">
                PF-eligible wages, usually basic pay plus DA, set the employer share included in your package. Gratuity and non-cash
                parts, such as employer-paid insurance, are left out of pay and tax. Taxable perks, such as a company car, are not modelled.
              </p>
            )}
          </OptionalSection>
        )}

        {rules80C !== undefined && (
          <OptionalSection key={"relief" + resets} title="80C and HRA (optional)" startOpen={!!(form.section80C || form.hraReceived || form.rentPaid || form.basicPay)}
            force={!!fieldError("oldRegime", 0)}>
            <div className="grid gap-5 pt-1 sm:grid-cols-2">
              <MoneyField {...money} label="80C payments besides PF" value={form.section80C} onChange={(section80C) => update({ section80C })} placeholder="0"
                error={fieldError("oldRegime", MAX_AMOUNT, "section80C")} />
              <p className="text-sm text-text-secondary sm:mt-6 sm:self-start">
                Up to {format(rules80C)} a year is deducted. Employee PF entered above counts towards the same limit.
              </p>
              {hraRules && (
                <>
                  <MoneyField {...money} label="Annual HRA received" value={form.hraReceived} onChange={(hraReceived) => update({ hraReceived })}
                    error={fieldError("oldRegime", cashPay - Number(form.basicPay), "hraReceived")} />
                  <MoneyField {...money} label="Annual basic pay and DA" value={form.basicPay} onChange={(basicPay) => update({ basicPay })}
                    error={fieldError("oldRegime", cashPay - Number(form.hraReceived), "basicPay")} />
                  <MoneyField {...money} label="Annual rent paid" value={form.rentPaid} onChange={(rentPaid) => update({ rentPaid })}
                    error={fieldError("oldRegime", MAX_AMOUNT, "rentPaid")} />
                  <SelectField label="City you rent in" value={form.rentCity} onChange={(value) => update({ rentCity: rentCitySchema.parse(value) })}>
                    {rentCitySchema.options.map((city) => <option key={city} value={city}>{rentCities[city]}</option>)}
                  </SelectField>
                </>
              )}
            </div>
            {hraRules && (
              <p className="mt-3 text-sm text-text-secondary">
                {hraIncomplete && <strong className="text-text-primary">Enter HRA, basic pay and rent to include the exemption. </strong>}
                The exempt part is the least of your HRA, rent above {percent(hraRules.rentOffsetRate)} of basic pay, and {percent(hraRules.higherRate)} of
                basic pay in {higherRateCities} or {percent(hraRules.otherRate)} elsewhere. It does not apply to a home you own.
              </p>
            )}
          </OptionalSection>
        )}
      </div>

      <ResultPanel input={parsed.data} result={result} ruleId={selected.id} symbol={symbol} format={format}
        schedule={schedule} onSchedule={quick ? undefined : setSchedule}
        pfMissing={isCtc && !form.annualWages} signedIn={signedIn} loginHref={"/login?next=" + (quick ? "/" : "/salary-calculator")} />
      <section aria-label="Tax rules" className="mx-5 border-t border-border-subtle py-5 sm:mx-8 split:col-start-1 split:mx-6 lg:mx-8">
        <h2 className="text-sm font-medium">Tax rules for {selected.taxYear}, version {selected.version}</h2>
        <p className="mt-1 text-sm text-text-secondary">
          {country === "india" ? "Salary-only estimate for a resident under 60. Includes standard deduction, rebate and cess."
            : country === "usa" ? "US federal income tax and FICA. For joint estimates, use one earner’s wages."
            : "Employment income tax and annualised employee National Insurance."}
        </p>
        <a href={selected.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-secondary underline underline-offset-4">
          {selected.sourceName} <ExternalLink size={16} aria-label="(opens in a new tab)" />
        </a>
      </section>

      <details className="border-t border-border-subtle px-5 sm:px-8 split:col-span-2 split:px-6 lg:px-8">
        <summary className="py-4 text-sm font-medium">Income-tax bands and allowance</summary>
        <p className="mb-5 max-w-[80ch] text-sm text-text-secondary">
          {format(profiles[profile]?.allowance ?? 0)} standard allowance or deduction before any taper. Your taxable income is{" "}
          {format(result?.taxableIncome ?? 0)}, and each rate applies only to the part inside its band.
        </p>
        <TaxBands bands={selected.brackets[profile] ?? []} taxableIncome={result?.taxableIncome ?? 0} money={currency({ maximumFractionDigits: 0 })} percent={percent} />
      </details>
    </Card>
  );
}
