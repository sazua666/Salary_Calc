import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/Calculator";
import { CountryLinks } from "@/components/countries/CountryLinks";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "Salary Calculator: Work Out Your Take-Home Pay",
  description: "Enter your salary, bonus and deductions to see your take-home pay per year and per month, with every tax and contribution listed. For India, the US and the UK.",
};

export default function SalaryCalculatorPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Global salary calculator" title="What Do You Actually" accent="Take Home?">
        Tailor income, variable pay, and payroll deductions to see a take-home estimate built around your situation.
      </PageHeader>
      <Calculator />
      <section className="mx-auto max-w-6xl pt-16">
        <SectionHeading title="Salary calculators by country" />
        <CountryLinks />
      </section>
    </PageShell>
  );
}
