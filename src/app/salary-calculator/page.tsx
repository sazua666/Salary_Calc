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
      <PageHeader title="What do you actually take home?">
        A salary calculator for India, the US and the UK. Change any figure and the breakdown updates as you type.
      </PageHeader>
      <Calculator />
      <section className="pt-16">
        <SectionHeading title="Salary calculators by country" />
        <CountryLinks />
      </section>
    </PageShell>
  );
}
