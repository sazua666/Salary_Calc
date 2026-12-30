import type { Metadata } from "next";
import Link from "next/link";
import { IncomeChart, TaxShareChart } from "@/components/countries/CountryCharts";
import { CountryRules } from "@/components/countries/CountryRules";
import { ShareKept } from "@/components/countries/ShareKept";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { currentRules } from "@/lib/server/current-rules";
import { taxShares } from "@/tax/compare-tax";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { TaxRuleSet } from "@/tax/engine/types";

export const metadata: Metadata = {
  title: "Compare Take-Home Pay in India, the US and the UK",
  description: "See how much of a salary you keep in India, the US and the UK, with current tax bands, deductions and income per person side by side.",
};

const planned = ["Germany", "France", "Netherlands", "Ireland", "Spain", "Sweden", "Canada", "Australia"];

const ruleBasis = ({ country, taxYear }: TaxRuleSet) =>
  countries[country].label + " " + taxYear + " (" + profileLabels[countries[country].profiles[0]] + ")";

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
