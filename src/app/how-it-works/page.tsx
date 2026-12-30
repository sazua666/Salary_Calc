import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, Calculator, FileText, Globe, Landmark, SlidersHorizontal, Wallet } from "lucide-react";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";

export const metadata: Metadata = {
  title: "How Your Take-Home Pay Is Calculated",
  description: "Step by step from gross salary or CTC to take-home pay: tax bands, standard deductions, PF, Social Security, Medicare and National Insurance explained.",
};

const steps = [
  {
    icon: Globe,
    title: "Choose your country",
    description: "Select where you work. SalaryCalc loads that country’s published rules: tax year, brackets, allowances, and contributions.",
    detail: "Each set of rules has a year and a version, shown under every result.",
  },
  {
    icon: Wallet,
    title: "Enter your salary or CTC",
    description: "Enter your gross annual salary or, for India, your Cost to Company (CTC). Type the exact number or drag the slider. The result updates as you go.",
    detail: "CTC is not take-home. SalaryCalc separates employer costs, employee deductions, and cash pay.",
  },
  {
    icon: SlidersHorizontal,
    title: "Select tax options",
    description: "For India, choose the New or Old tax regime. For the US, your filing status sets your standard deduction and brackets. For the UK, choose your tax region.",
    detail: "Your estimate uses only what you select and enter.",
  },
  {
    icon: Banknote,
    title: "See your take-home",
    description: "See your annual and monthly take-home, with separate lines for income tax and employee contributions. Open the tax bands to see which rates apply.",
    detail: "Copy a link to share the result, or sign in to save it.",
  },
];

const faqs = [
  {
    q: "Is SalaryCalc accurate?",
    a: "SalaryCalc uses official government-sourced tax brackets, deductions, and contribution rules. Results are estimates for planning purposes — actual payroll may vary based on employer-specific configurations, benefits, and local surcharges.",
  },
  {
    q: "What is CTC and why is it not the same as take-home?",
    a: "CTC (Cost to Company) includes everything your employer spends on you — salary, employer PF, gratuity, insurance, and other benefits. Many of these are costs the employer bears and never directly reach your bank account. Your take-home is only the cash after all deductions.",
  },
  {
    q: "What is the New vs Old tax regime in India?",
    a: "India introduced the New Tax Regime with lower slab rates but fewer deductions. The Old Tax Regime has higher slab rates but allows deductions under 80C, HRA, LTA, and more. When you choose the Old Regime, you can enter 80C payments and HRA; other deductions are not modelled. The New Regime is now the default as of FY 2023-24.",
  },
  {
    q: "Does SalaryCalc store my salary data?",
    a: "Only if you choose to save it. Estimates run in your browser. If you copy a link to a result, the amounts are inside the link itself: they are not sent to SalaryCalc, but anyone you give the link to can see them. When you sign in and choose Save calculation, SalaryCalc stores the inputs, estimated result, tax rule version, time, and any note in your private history, where you can delete them. The live visitor count uses a temporary connection identifier that is removed when the connection ends.",
  },
  {
    q: "How often is tax data updated?",
    a: "Select a published tax year in the calculator. Each rule version has a review date and an official source, and saved calculations keep the version used at the time.",
  },
  {
    q: "Why does SalaryCalc not show state taxes for the USA?",
    a: "The estimate covers federal income tax and FICA. Use your state and local payroll information for a more complete figure.",
  },
];

// Rates and thresholds are on the Tax Information page, which reads them from the published rules.
const methods = [
  {
    country: "india", name: "India",
    steps: [
      "Start with gross salary, or subtract employer PF, gratuity and other non-cash parts from CTC when entered",
      "In the Old Regime, subtract exempt HRA and 80C payments when entered",
      "Subtract the standard deduction for the chosen regime",
      "Apply the progressive tax slabs",
      "Apply the resident rebate and applicable marginal relief",
      "Apply any surcharge, then the health and education cess",
      "Subtract employee PF when PF-eligible wages are entered",
    ],
  },
  {
    country: "usa", name: "United States",
    steps: [
      "Start with gross salary",
      "Subtract the standard deduction for the chosen filing status and year",
      "Apply the progressive federal tax brackets",
      "Add Social Security, up to its annual wage limit, and Medicare",
      "Add the Additional Medicare tax above the filing-status threshold",
      "Subtract any other payroll deductions entered",
    ],
  },
  {
    country: "uk", name: "United Kingdom",
    steps: [
      "Start with gross salary",
      "Subtract the Personal Allowance, which shrinks for high incomes",
      "Apply the bands for England, Wales and Northern Ireland, or Scotland’s own bands",
      "Subtract employee National Insurance at its main and upper rates",
      "Subtract any other payroll deductions entered",
    ],
  },
] as const;

const ctcStages = [
  { icon: FileText, title: "Gross CTC", text: "Everything your employer spends on you: salary, PF, gratuity, benefits." },
  { icon: Calculator, title: "Taxable income", text: "CTC minus employer PF, gratuity and other non-cash parts, then minus the standard deduction." },
  { icon: Landmark, title: "Tax and contributions", text: "Progressive income tax, cess, employee PF, and any other deductions." },
  { icon: Banknote, title: "Net salary", text: "The amount credited to your bank account." },
];

export default function HowItWorksPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="How it works" title="Salary Calculations," accent="Clearly Explained.">
        No black boxes. No flat-rate guesses. Every number is worked out step by step from official government tax rules.
      </PageHeader>

      <ol className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
        {steps.map(({ icon: Icon, title, description, detail }, index) => (
          <li key={title} className="glass-card p-6">
            <div className="flex items-center gap-4">
              <span className="icon-badge"><Icon size={22} aria-hidden="true" /></span>
              <h2 className="text-lg font-semibold">{index + 1}. {title}</h2>
            </div>
            <p className="mt-4 text-text-secondary">{description}</p>
            <p className="inset-panel mt-4 px-4 py-3 text-sm text-text-secondary">{detail}</p>
          </li>
        ))}
      </ol>

      <section className="mx-auto max-w-6xl pt-16">
        <SectionHeading title="How tax is calculated">
          SalaryCalc never uses a flat tax rate. Each country is calculated band by band and contribution by contribution. See the{" "}
          <Link href="/tax-information" className="font-medium text-secondary underline">current rates and limits</Link>.
        </SectionHeading>
        <div className="grid gap-5 lg:grid-cols-3">
          {methods.map(({ country, name, steps: method }) => (
            <Card key={country} className="p-6">
              <h3 className="flex items-center gap-3 text-lg font-semibold"><Flag country={country} /> {name}</h3>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-text-secondary marker:font-semibold marker:text-primary">
                {method.map((step) => <li key={step} className="pl-1">{step}</li>)}
              </ol>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl pt-16">
        <SectionHeading title="What happens between CTC and your bank account?">The four stages of pay for employees in India.</SectionHeading>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ctcStages.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="glass-card p-6">
              <span className="icon-badge"><Icon size={22} aria-hidden="true" /></span>
              <h3 className="mt-4 font-semibold">{index + 1}. {title}</h3>
              <p className="mt-2 text-text-secondary">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl pt-16">
        <SectionHeading title="Common questions" />
        <div className="space-y-4">
          {faqs.map(({ q, a }) => (
            <Card key={q} className="p-6">
              <h3 className="font-semibold">{q}</h3>
              <p className="mt-2 text-text-secondary">{a}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="pt-16 text-center">
        <SectionHeading title="Ready to see your take-home?">Enter your salary and get a full breakdown in seconds.</SectionHeading>
        <Link href="/salary-calculator" className={buttonClass()}>Start calculating</Link>
      </section>
    </PageShell>
  );
}
