import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { moneyFor, savedDate } from "@/lib/format-calculation";
import { requirePageUser } from "@/lib/server/access";
import { getCalculation } from "@/lib/server/calculations";
import { countries, profileLabels, recordIdSchema } from "@/tax/engine/schemas";
import { DeleteForm } from "./DeleteForm";
import { CalculationExport } from "./CalculationExport";

export default async function CalculationDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser("/dashboard");
  const id = recordIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const item = await getCalculation(user.id, id.data);
  if (!item) notFound();
  const { input, result, country } = item;
  const money = (amount: number) => moneyFor(country, amount);
  return (
    <>
      <Link className="text-sm font-bold text-primary hover:underline" href="/dashboard">← History</Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{countries[country].label} · {item.taxYear}</h1>
          <p className="mt-1 text-text-secondary">{profileLabels[item.profile]} · Saved {savedDate(item.createdAt)}</p>
        </div>
        <DeleteForm id={item.id} />
      </header>
      <CalculationExport filename={"salarycalc-" + country + "-" + item.taxYear + "-" + item.id}>
      <div>
        <h2 className="text-xl font-bold">{countries[country].label} · {item.taxYear} · {profileLabels[item.profile]}</h2>
        <p className="mt-1 text-sm text-text-secondary">Saved {savedDate(item.createdAt)}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-3 p-6">
          <h2 className="text-xl font-bold">Saved inputs</h2>
          <dl className="space-y-2 text-sm">
            <Row label={input.salaryBasis === "ctc" ? "Base CTC" : "Base salary"} value={money(input.salary)} />
            <Row label="Bonus" value={money(input.bonus)} />
            <Row label="Other payroll deductions" value={money(input.additionalDeductions)} />
            {input.pf && <Row label={input.pf.capped ? "PF wages (cap applied in estimate)" : "PF wages"} value={money(input.pf.annualWages)} />}
          </dl>
          {item.notes && <p className="whitespace-pre-wrap break-words border-t border-border-subtle pt-3 text-sm">{item.notes}</p>}
        </Card>
        <Card className="space-y-3 p-6">
          <h2 className="text-xl font-bold">Saved estimate</h2>
          <p className="font-mono text-2xl font-bold text-primary">{money(result.netAnnual)} / year</p>
          <dl className="space-y-2 text-sm">
            <Row label="Monthly take-home" value={money(result.netMonthly)} />
            <Row label="Taxable income" value={money(result.taxableIncome)} />
            <Row label="Income tax total" value={money(result.incomeTax)} />
            <Row label="Payroll taxes total" value={money(result.socialTaxes)} />
            <Row label="Employer PF" value={money(result.employerContributions)} />
            <Row label="Total deductions" value={money(result.totalDeductions)} />
            <Row label="Effective income-tax rate" value={result.effectiveTaxRate.toFixed(2) + "%"} />
          </dl>
          <p className="text-sm text-text-secondary">
            Rules version {result.metadata.rulesVersion} · <a className="text-primary hover:underline" href={result.metadata.sourceUrl} rel="noreferrer" target="_blank">{result.metadata.sourceName}</a>
          </p>
        </Card>
      </div>
      <Card className="space-y-3 p-6">
        <h2 className="text-xl font-bold">Breakdown</h2>
        <dl className="space-y-2 text-sm">{result.breakdown.map((line) => <Row key={line.id} label={line.name} value={money(line.amount)} />)}</dl>
      </Card>
      </CalculationExport>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-text-secondary">{label}</dt><dd className="shrink-0 font-mono">{value}</dd></div>;
}
