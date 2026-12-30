import type { Metadata } from "next";
import Link from "next/link";
import { IncomeChart, TaxShareChart } from "@/components/countries/CountryCharts";
import { CountryRules } from "@/components/countries/CountryRules";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { currentRules } from "@/lib/server/current-rules";
import { taxShares } from "@/tax/compare-tax";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { TaxRuleSet } from "@/tax/engine/types";

export const metadata: Metadata = {
  title: "Compare Take-Home Pay in India, the US and the UK",
  description: "See how much of a salary you keep in India, the US and the UK, with current tax bands, deductions and income per person side by side.",
};

const examples = {
  india: { salaries: [600000, 1200000, 2400000, 5000000, 10000000], leftOut: "before any provident fund" },
  usa: { salaries: [40000, 80000, 120000, 200000, 400000], leftOut: "before state and city taxes" },
  uk: { salaries: [20000, 40000, 80000, 120000, 200000], leftOut: "before any pension contribution" },
};
const planned = ["Germany", "France", "Netherlands", "Ireland", "Spain", "Sweden", "Canada", "Australia"];

const ruleBasis = ({ country, taxYear }: TaxRuleSet) =>
  countries[country].label + " " + taxYear + " (" + profileLabels[countries[country].profiles[0]] + ")";

function ShareKept({ rule }: { rule: TaxRuleSet }) {
  const { label, currency, locale, profiles } = countries[rule.country];
  const { salaries, leftOut } = examples[rule.country];
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
  return (
    <Card className="p-5 sm:p-6">
      <table className="w-full text-left">
        <caption className="mb-4 text-left">
          <span className="flex items-center gap-3 text-lg font-semibold"><Flag country={rule.country} /> {label}, {rule.taxYear}</span>
          <span className="mt-1 block text-sm text-text-secondary">{profileLabels[profiles[0]]}, {leftOut}</span>
        </caption>
        <thead className="text-sm text-text-secondary">
          <tr><th scope="col" className="pb-2 font-medium">Salary</th><th scope="col" className="pb-2 text-right font-medium">Take-home</th><th scope="col" className="pb-2 text-right font-medium">You keep</th></tr>
        </thead>
        {salaries.map((salary) => {
          const { netAnnual } = calculateSalary({ country: rule.country, taxYear: rule.taxYear, profile: profiles[0], salary }, rule);
          const kept = (netAnnual / salary) * 100;
          return (
            <tbody key={salary} className="tabular-nums">
              <tr>
                <th scope="row" className="pt-3 font-medium">{money.format(salary)}</th>
                <td className="pt-3 text-right text-text-secondary">{money.format(netAnnual)}</td>
                <td className="pt-3 text-right font-semibold">{kept.toFixed(1)}%</td>
              </tr>
              <tr aria-hidden="true">
                <td colSpan={3} className="pt-1.5">
                  <div className="h-2 rounded-r bg-elevated"><div className="h-full rounded-r bg-primary" style={{ width: kept + "%" }} /></div>
                </td>
              </tr>
            </tbody>
          );
        })}
      </table>
    </Card>
  );
}

export default async function CountriesPage() {
  const rules = await currentRules();
  return (
    <PageShell>
      <PageHeader eyebrow="Supported countries" title="Global Tax," accent="Locally Understood.">
        Every country has its own tax system. SalaryCalc applies each government’s published rules to estimate what you keep.
      </PageHeader>
      <CountryRules rules={rules} />

      <section className="pt-16">
        <SectionHeading title="Income and tax compared" />
        <div className={rules.length > 0 ? "grid gap-5 lg:grid-cols-2" : "mx-auto max-w-3xl"}>
          <IncomeChart />
          {rules.length > 0 && <TaxShareChart data={taxShares(rules)} basis={rules.map(ruleBasis).join(", ")} />}
        </div>
      </section>

      {rules.length > 0 && (
        <section className="pt-16">
          <SectionHeading title="How much of a salary you keep">
            Estimates from this calculator, using the tax rules above. Income tax and employee contributions are taken off. The percentages
            compare tax only, not living costs or public services.
          </SectionHeading>
          <div className="grid gap-5 lg:grid-cols-3">{rules.map((rule) => <ShareKept key={rule.country} rule={rule} />)}</div>
          <p className="pt-8 text-center"><Link href="/salary-calculator" className={buttonClass()}>Calculate your own salary</Link></p>
        </section>
      )}

      <section className="pt-16">
        <Card className="p-6 text-center sm:p-8">
          <h2 className="text-xl font-semibold">More countries are planned</h2>
          <p className="mt-2 text-text-secondary">A country is added once its rules can be checked against official government sources.</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-3">
            {planned.map((name) => <li key={name} className="rounded-full border border-border-subtle bg-elevated/50 px-4 py-2 text-sm text-text-secondary">{name}</li>)}
          </ul>
        </Card>
      </section>
    </PageShell>
  );
}
