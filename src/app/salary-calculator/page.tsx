import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/Calculator";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "Salary Calculator — Calculate Your Take-Home Pay | SalaryCalc",
  description: "Enter your salary or CTC and instantly see your take-home pay, taxes, and deductions for India, USA, and UK.",
};

export default function SalaryCalculatorPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Global salary calculator" title="What Do You Actually" accent="Take Home?">
        Tailor income, variable pay, and payroll deductions to see a take-home estimate built around your situation.
      </PageHeader>
      <Calculator />
    </PageShell>
  );
}
