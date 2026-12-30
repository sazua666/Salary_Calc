import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator } from "@/components/calculator/Calculator";
import { presets } from "@/components/calculator/form-state";
import { CountryRuleCard } from "@/components/countries/CountryRules";
import { ShareKept } from "@/components/countries/ShareKept";
import { JsonLd } from "@/components/layout/JsonLd";
import { PageHeader, PageShell, SectionHeading } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
import { currentRules } from "@/lib/server/current-rules";
import { site } from "@/lib/site";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries, countrySchema } from "@/tax/engine/schemas";
import type { Country, TaxProfile } from "@/tax/engine/types";

type Props = { params: Promise<{ country: string }> };
/** `keep` is the yearly take-home on the example salary, worked out from the current rules. */
type Example = { salary: string; year: string; keep: (profile: TaxProfile) => string };

const content: Record<Country, {
  title: string; description: string; heading: string; accent: string; intro: string;
  questions: { q: string; a: (example: Example) => string }[];
}> = {
  india: {
    title: "India In-Hand Salary Calculator",
    description: "Turn your CTC or gross salary into in-hand pay per month, under the new or old tax regime, with income tax, cess, PF, 80C and HRA.",
    heading: "India Salary Calculator,", accent: "From CTC to In-Hand.",
    intro: "See your monthly in-hand salary under the new or old tax regime, with income tax, cess and PF shown line by line.",
    questions: [
      {
        q: "What is the difference between CTC and in-hand salary?",
        a: () => "CTC is everything your employer spends on you, including employer PF, gratuity and insurance. In-hand salary is the cash that reaches your bank after those parts, income tax and your own PF are taken off. Choose Cost to company (CTC) as the salary basis to enter them.",
      },
      {
        q: "Does the new or the old tax regime give more in-hand?",
        a: ({ salary, year, keep }) => `It depends on your deductions. On a salary of ${salary} with none, you keep ${keep("new")} in ${year} under the new regime and ${keep("old")} under the old one. Large 80C and HRA amounts can change that, so switch the tax regime above and compare your own figures.`,
      },
    ],
  },
  usa: {
    title: "US Take-Home Pay Calculator",
    description: "Work out your US take-home pay per year and per paycheck after federal income tax, Social Security and Medicare, for every filing status.",
    heading: "US Salary Calculator,", accent: "After Federal Taxes.",
    intro: "See your pay after federal income tax, Social Security and Medicare, per year, per month or per biweekly paycheck.",
    questions: [
      {
        q: "Are state taxes included?",
        a: () => "No. The estimate covers federal income tax, Social Security and Medicare. Many states and some cities also tax wages, so your paycheck can be lower. You can enter an amount for them under Other annual payroll deductions.",
      },
      {
        q: "How does filing status change take-home pay?",
        a: ({ salary, year, keep }) => `It sets your standard deduction and tax brackets. On one salary of ${salary} in ${year}, a single filer keeps ${keep("single")}, a head of household keeps ${keep("head")}, and a married couple filing jointly keeps ${keep("joint")}.`,
      },
    ],
  },
  uk: {
    title: "UK Take-Home Pay Calculator",
    description: "Work out your UK take-home pay per year and per month after Income Tax and National Insurance, in England, Wales, Northern Ireland or Scotland.",
    heading: "UK Salary Calculator,", accent: "After Tax and NI.",
    intro: "See your pay after Income Tax and National Insurance, including the lower Personal Allowance on high incomes.",
    questions: [
      {
        q: "Is take-home pay different in Scotland?",
        a: ({ salary, year, keep }) => `Yes. Scotland sets its own Income Tax bands, while National Insurance is the same across the UK. On a salary of ${salary} in ${year}, you keep ${keep("scotland")} in Scotland and ${keep("standard")} in England, Wales or Northern Ireland.`,
      },
      {
        q: "Are pensions and student loans included?",
        a: () => "No. Pension contributions, salary sacrifice and student loan repayments change what reaches your bank. You can enter an amount for them under Other annual payroll deductions.",
      },
    ],
  },
};

async function load({ params }: Props) {
  const country = countrySchema.safeParse((await params).country).data;
  if (!country) notFound();
  return { country, page: content[country], rule: (await currentRules()).find((rule) => rule.country === country) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, rule } = await load(props);
  return { title: page.title + (rule ? " " + rule.taxYear : ""), description: page.description };
}

export default async function CountryCalculatorPage(props: Props) {
  const { country, page, rule } = await load(props);
  const { label, locale, currency } = countries[country];
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const { salary } = presets[country];
  const example = rule && {
    salary: money(salary), year: rule.taxYear,
    keep: (profile: TaxProfile) => money(calculateSalary({ country, taxYear: rule.taxYear, profile, salary }, rule).netAnnual),
  };
  const trail = [["Home", "/"], ["Salary calculator", "/salary-calculator"], [label, "/salary-calculator/" + country]];

  return (
    <PageShell>
      <JsonLd data={{
        "@type": "BreadcrumbList",
        itemListElement: trail.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: site.url + path })),
      }} />
      <nav aria-label="Breadcrumb" className="pt-4 text-sm text-text-secondary">
        <ol className="flex flex-wrap items-center gap-x-2">
          {trail.map(([name, path], index) => (
            <li key={path} className="flex items-center gap-x-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index < trail.length - 1 ? <Link href={path} className="inline-flex min-h-11 items-center hover:underline">{name}</Link> : <span aria-current="page">{name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <PageHeader eyebrow={label + (rule ? " " + rule.taxYear : "")} title={page.heading} accent={page.accent}>{page.intro}</PageHeader>
      <Calculator country={country} />

      {rule && example && (
        <>
          <section className="mx-auto max-w-6xl pt-16">
            <SectionHeading title={"The rules used for " + rule.taxYear} />
            <div className="grid gap-5 lg:grid-cols-2">
              <CountryRuleCard rule={rule} />
              <ShareKept rule={rule} />
            </div>
          </section>
          <section className="mx-auto max-w-3xl pt-16">
            <SectionHeading title="Common questions" />
            <div className="space-y-4">
              {page.questions.map(({ q, a }) => (
                <Card key={q} className="p-6">
                  <h3 className="font-semibold">{q}</h3>
                  <p className="mt-2 text-text-secondary">{a(example)}</p>
                </Card>
              ))}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
