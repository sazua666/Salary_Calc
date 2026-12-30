import type { Metadata } from "next";
import Link from "next/link";
import { CountryRules } from "@/components/countries/CountryRules";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { currentRules } from "@/lib/server/current-rules";

export const metadata: Metadata = {
  title: "Current Tax Rates for India, the US and the UK",
  description: "The income tax bands, standard deductions and payroll contributions SalaryCalc uses for India, the US and the UK, each linked to its official source.",
};

const steps = [
  ["Start with gross pay", "Enter your annual CTC or salary before tax."],
  ["Add your context", "Use the full calculator to include an annual bonus and any known payroll deductions."],
  ["Confirm with payroll", "Use the result for planning. Payroll or a qualified adviser can confirm your exact outcome."],
];

export default async function TaxInformationPage() {
  const rules = await currentRules();
  return (
    <PageShell>
      <PageHeader eyebrow="Tax information" title="The rules behind" accent="your estimate.">
        What SalaryCalc includes, which tax year it uses, and where to check the official rules.
      </PageHeader>
      <CountryRules rules={rules} />
      <Card className="mt-8 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">How to use these estimates</h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title}>
              <h3 className="font-semibold"><span className="mr-2 text-primary">{index + 1}.</span>{title}</h3>
              <p className="mt-1 text-text-secondary">{text}</p>
            </li>
          ))}
        </ol>
        <Link href="/salary-calculator" className={buttonClass("default", "mt-7")}>Open the full calculator</Link>
      </Card>
    </PageShell>
  );
}
