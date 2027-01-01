import { Card } from "@/components/ui/card";
import { moneyFor } from "@/lib/format-calculation";
import { rentCities } from "@/tax/engine/schemas";
import type { getCalculation } from "@/lib/server/calculations";

export type SavedCalculation = NonNullable<Awaited<ReturnType<typeof getCalculation>>>;

export function SavedCalculationDetails({ item, exportLayout = false }: { item: SavedCalculation; exportLayout?: boolean }) {
  const { input, result, country } = item;
  const money = (amount: number) => moneyFor(country, amount);
  return (
    <>
      <div className={exportLayout ? "grid grid-cols-2 gap-4" : "grid gap-5 md:grid-cols-2"}>
        <Card className="min-w-0 space-y-3 p-6">
          <h2 className="text-xl font-semibold">Saved inputs</h2>
          <dl className="space-y-2 text-sm">
            <Row label={input.salaryBasis === "ctc" ? "Base CTC" : "Base salary"} value={money(input.salary)} />
            <Row label="Bonus" value={money(input.bonus)} />
            <Row label="Other payroll deductions" value={money(input.additionalDeductions)} />
            {input.pf && <Row label={input.pf.capped ? "PF wages (cap applied in estimate)" : "PF wages"} value={money(input.pf.annualWages)} />}
            {!!input.ctcParts?.gratuity && <Row label="Gratuity in CTC" value={money(input.ctcParts.gratuity)} />}
            {!!input.ctcParts?.otherNonCash && <Row label="Other non-cash CTC parts" value={money(input.ctcParts.otherNonCash)} />}
            {input.state && <Row label="State" value={input.state + (input.womensRate ? ", women’s rate" : "")} />}
            {!!input.oldRegime?.section80C && <Row label="80C payments besides PF" value={money(input.oldRegime.section80C)} />}
            {!!input.oldRegime?.hraReceived && <Row label="HRA received" value={money(input.oldRegime.hraReceived)} />}
            {!!input.oldRegime?.basicPay && <Row label="Basic pay and DA" value={money(input.oldRegime.basicPay)} />}
            {!!input.oldRegime?.rentPaid && <Row label={"Rent paid, " + rentCities[input.oldRegime.rentCity]} value={money(input.oldRegime.rentPaid)} />}
          </dl>
          {input.salaryBasis === "ctc" && !input.pf && (
            <p className="text-sm text-text-secondary">Employer PF was not entered, so this estimate is probably too high.</p>
          )}
          {item.notes && <p className="whitespace-pre-wrap break-words border-t border-border-subtle pt-3 text-sm">{item.notes}</p>}
        </Card>
        <Card className="min-w-0 space-y-3 p-6">
          <h2 className="text-xl font-semibold">Saved estimate</h2>
          <p className="font-display text-2xl font-medium text-primary">{money(result.netAnnual)} / year</p>
          <dl className="space-y-2 text-sm">
            <Row label="Monthly take-home" value={money(result.netMonthly)} />
            <Row label="Taxable income" value={money(result.taxableIncome)} />
            <Row label="Income tax total" value={money(result.incomeTax)} />
            <Row label="Payroll taxes total" value={money(result.socialTaxes)} />
            {input.state && <Row label="Professional tax" value={money(result.professionalTax)} />}
            <Row label="Employer PF" value={money(result.employerContributions)} />
            <Row label="Total deductions" value={money(result.totalDeductions)} />
            <Row label="Effective income-tax rate" value={result.effectiveTaxRate.toFixed(2) + "%"} />
          </dl>
          <p className="text-sm text-text-secondary">
            Rules version {result.metadata.rulesVersion} · <a className="text-secondary hover:underline" href={result.metadata.sourceUrl} rel="noreferrer" target="_blank">{result.metadata.sourceName}</a>
          </p>
        </Card>
      </div>
      <Card className="min-w-0 space-y-3 p-6">
        <h2 className="text-xl font-semibold">Breakdown</h2>
        <dl className="space-y-2 text-sm">{result.breakdown.map((line) => <Row key={line.id} label={line.name} value={money(line.amount)} />)}</dl>
      </Card>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-text-secondary">{label}</dt><dd className="shrink-0 font-medium">{value}</dd></div>;
}
