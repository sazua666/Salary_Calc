"use client";

import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Calculator, ExternalLink } from "lucide-react";
import { decodeCalculation, SHARE_PREFIX } from "@/lib/share-link";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries, MAX_AMOUNT, profileLabels, rentCities, rentCitySchema } from "@/tax/engine/schemas";
import type { Country, TaxProfile, TaxRuleSet } from "@/tax/engine/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { MoneyField, OptionalSection, SelectField } from "./fields";
import { formFromInput, initialForm, parseForm, presets, type FormState } from "./form-state";
import { ResultPanel } from "./ResultPanel";

type Props = { rules: TaxRuleSet[]; today: string; signedIn: boolean; quick: boolean; country?: Country };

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
        <p role="alert" className="mx-auto mb-5 max-w-6xl rounded-xl border border-warning p-4">
          This shared link is incomplete or uses a tax year that is no longer available. The calculator shows example amounts instead.
        </p>
      )}
      {/* A new link starts a fresh form. */}
      <CalculatorForm key={shared} initial={start ?? initialForm(rules, country ?? rules[0].country, today)} rules={rules} today={today} signedIn={signedIn} quick={quick} />
    </>
  );
}

function CalculatorForm({ initial, rules, today, signedIn, quick }: Props & { initial: FormState }) {
  const [form, setForm] = useState(initial);
  const [schedule, setSchedule] = useState<"monthly" | "biweekly">("monthly");
  const update = (change: Partial<FormState>) => setForm((current) => ({ ...current, ...change }));

  const { country, profile } = form;
  const cfg = countries[country];
  const { symbol, step, max } = presets[country];
  const yearRules = rules.filter((rule) => rule.country === country);
  const selected = yearRules.find((rule) => rule.taxYear === form.taxYear) ?? yearRules[0];
  const { payroll, profiles } = selected.settings;
  const rules80C = profiles[profile]?.section80CLimit;
  const hraRules = profiles[profile]?.hra;
  const isCtc = country === "india" && form.salaryBasis === "ctc";
  const parsed = parseForm(form, selected);
  const result = parsed.success ? calculateSalary(parsed.data, selected) : null;
  const format = (amount: number) => new Intl.NumberFormat(cfg.locale, {
    style: "currency", currency: cfg.currency, maximumFractionDigits: 2,
  }).format(amount);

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

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <Card className="p-5 sm:p-7 lg:col-span-7">
          <div className="mb-6 flex items-center gap-4">
            <span className="icon-badge"><Calculator size={24} aria-hidden="true" /></span>
            <h2 className="text-xl font-semibold sm:text-2xl">Calculate your take-home pay</h2>
          </div>
          <fieldset className="mb-6">
            <legend className="label">Country</legend>
            <div className="flex flex-wrap gap-3">
              {(Object.keys(countries) as Country[]).filter((key) => rules.some((rule) => rule.country === key)).map((option) => (
                <Button key={option} type="button" aria-pressed={country === option} variant={country === option ? "default" : "outline"}
                  onClick={() => setForm(initialForm(rules, option, today))}>
                  <Flag country={option} /> {countries[option].label}
                </Button>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            <SelectField label="Tax year" value={selected.taxYear} onChange={(taxYear) => update({ taxYear })}>
              {yearRules.map((rule) => <option key={rule.id}>{rule.taxYear}</option>)}
            </SelectField>
            <SelectField label={country === "india" ? "Tax regime" : country === "usa" ? "Filing status" : "Tax region"}
              value={profile} onChange={(value) => update({ profile: value as TaxProfile })}>
              {cfg.profiles.map((option) => <option key={option} value={option}>{profileLabels[option]}</option>)}
            </SelectField>
            {country === "india" && (
              <SelectField label="Salary basis" value={form.salaryBasis} onChange={(value) => update({ salaryBasis: value as "gross" | "ctc" })}>
                <option value="gross">Gross employment income</option>
                <option value="ctc">Cost to company (CTC)</option>
              </SelectField>
            )}
            <MoneyField label={salaryLabel} value={form.salary} onChange={(salary) => update({ salary })} symbol={symbol}
              error={fieldError("salary", MAX_AMOUNT - bonus)}>
              <input type="range" aria-label={"Adjust " + salaryLabel.toLowerCase().replace("ctc", "CTC")} min={0} max={max} step={step}
                value={sliderValue} style={{ "--fill": (sliderValue / max) * 100 + "%" } as CSSProperties} aria-valuetext={format(basePay || 0)}
                onChange={(event) => update({ salary: event.target.value })} className="slider -mb-2 mt-1.5" />
            </MoneyField>
            {!quick && (
              <>
                <MoneyField label="Annual taxable bonus" value={form.bonus} onChange={(value) => update({ bonus: value })} symbol={symbol}
                  error={fieldError("bonus", MAX_AMOUNT - basePay)} />
                <MoneyField label="Other annual payroll deductions" value={form.deductions} onChange={(deductions) => update({ deductions })} symbol={symbol}
                  error={fieldError("additionalDeductions", basePay + bonus)
                    ?? (result && result.netAnnual < 0 ? "Deductions are larger than your pay after tax." : undefined)} />
                <SelectField label="Display take-home by" value={schedule} onChange={(value) => setSchedule(value as "monthly" | "biweekly")}>
                  <option value="monthly">Month</option>
                  <option value="biweekly">Two weeks</option>
                </SelectField>
              </>
            )}
          </div>

          {payroll.kind === "india" && (
            <OptionalSection title={isCtc ? "Provident fund and non-cash CTC parts" : "Provident fund (optional)"}
              startOpen={!!initial.annualWages} force={isCtc || !!pfError}>
              <div className="grid gap-5 pt-1 sm:grid-cols-2">
                <MoneyField label="Annual PF-eligible wages" value={form.annualWages} onChange={(annualWages) => update({ annualWages })} symbol={symbol} error={pfError} />
                <label className="flex min-h-11 items-center gap-3 text-text-secondary sm:mt-6 sm:self-start">
                  <input type="checkbox" checked={form.capped} onChange={(event) => update({ capped: event.target.checked })} className="checkbox" />
                  Cap PF wages at {format(payroll.pfAnnualCap)}
                </label>
                {isCtc && (
                  <>
                    <MoneyField label="Annual gratuity in CTC" value={form.gratuity} onChange={(gratuity) => update({ gratuity })} symbol={symbol}
                      error={fieldError("ctcParts", partsLeft - Number(form.otherNonCash), "gratuity")} />
                    <MoneyField label="Other non-cash parts" value={form.otherNonCash} onChange={(otherNonCash) => update({ otherNonCash })} symbol={symbol}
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
            <OptionalSection title="80C and HRA (optional)" startOpen={!!(initial.section80C || initial.hraReceived || initial.rentPaid || initial.basicPay)}
              force={!!fieldError("oldRegime", 0)}>
              <div className="grid gap-5 pt-1 sm:grid-cols-2">
                <MoneyField label="80C payments besides PF" value={form.section80C} onChange={(section80C) => update({ section80C })} symbol={symbol}
                  error={fieldError("oldRegime", MAX_AMOUNT, "section80C")} />
                <p className="text-sm text-text-secondary sm:mt-6 sm:self-start">
                  Up to {format(rules80C)} a year is deducted. Employee PF entered above counts towards the same limit.
                </p>
                {hraRules && (
                  <>
                    <MoneyField label="Annual HRA received" value={form.hraReceived} onChange={(hraReceived) => update({ hraReceived })} symbol={symbol}
                      error={fieldError("oldRegime", cashPay - Number(form.basicPay), "hraReceived")} />
                    <MoneyField label="Annual basic pay and DA" value={form.basicPay} onChange={(basicPay) => update({ basicPay })} symbol={symbol}
                      error={fieldError("oldRegime", cashPay - Number(form.hraReceived), "basicPay")} />
                    <MoneyField label="Annual rent paid" value={form.rentPaid} onChange={(rentPaid) => update({ rentPaid })} symbol={symbol}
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
        </Card>

        <ResultPanel input={parsed.data} result={result} ruleId={selected.id} schedule={schedule} format={format}
          pfMissing={isCtc && !form.annualWages} signedIn={signedIn} loginHref={"/login?next=" + (quick ? "/" : "/salary-calculator")} />
      </div>

      <Card className="p-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">{selected.taxYear} · Rules version {selected.version}</h3>
            <p className="mt-1 text-sm text-text-secondary">
              {country === "india" ? "Salary-only estimate for a resident under 60. Includes standard deduction, rebate and cess."
                : country === "usa" ? "US federal income tax and FICA. For joint estimates, use one earner’s wages."
                : "Employment income tax and annualised employee National Insurance."}
            </p>
          </div>
          <a href={selected.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-secondary hover:underline">
            {selected.sourceName} <ExternalLink size={16} aria-label="(opens in a new tab)" />
          </a>
        </div>
        <details className="mt-3 border-t border-border-subtle">
          <summary className="pb-1 pt-4 font-medium text-text-secondary">Income-tax bands and allowance</summary>
          <p className="my-3 text-sm text-text-secondary">
            {format(profiles[profile]?.allowance ?? 0)} standard allowance or deduction before any taper. Rates apply to the taxable income within each band.
          </p>
          <dl className="space-y-2 text-sm tabular-nums">
            {selected.brackets[profile]?.map((band) => (
              <div key={band.min} className="flex justify-between gap-4">
                <dt>{band.max === null ? "Over " + format(band.min) : format(band.min) + " – " + format(band.max)}</dt>
                <dd>{percent(band.rate)}</dd>
              </div>
            ))}
          </dl>
        </details>
      </Card>
    </div>
  );
}
