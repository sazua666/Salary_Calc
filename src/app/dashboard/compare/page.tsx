import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { moneyFor } from "@/lib/format-calculation";
import { requirePageUser } from "@/lib/server/access";
import { getCalculationsForComparison } from "@/lib/server/calculations";
import { countries, profileLabels, recordIdSchema } from "@/tax/engine/schemas";
import type { CalculationResult } from "@/tax/engine/types";
import { SavedDate } from "@/components/history/SavedDate";

const metrics = [
  ["netAnnual", "Annual take-home"], ["netMonthly", "Monthly take-home"], ["grossAnnual", "Gross income"],
  ["taxableIncome", "Taxable income"], ["incomeTax", "Income tax"], ["socialTaxes", "Payroll taxes (FICA or NI)"],
  ["employeeContributions", "Employee PF"], ["employerContributions", "Employer PF"],
  ["professionalTax", "Professional tax"], ["otherDeductions", "Other payroll deductions"], ["totalDeductions", "Total deductions"],
] as const satisfies readonly [keyof CalculationResult, string][];

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const user = await requirePageUser("/dashboard");
  const ids = (await searchParams).id;
  if (!Array.isArray(ids) || ids.length !== 2 || ids[0] === ids[1] || ids.some((id) => !recordIdSchema.safeParse(id).success)) notFound();
  const items = await getCalculationsForComparison(user.id, ids);
  if (items.length !== 2) notFound();
  return (
    <>
      <Link className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-secondary hover:underline" href="/dashboard"><ChevronLeft size={18} aria-hidden="true" /> History</Link>
      <h1 className="text-3xl font-medium tracking-[-0.02em]">Compare calculations</h1>
      {items[0].country !== items[1].country && <p className="text-sm text-text-secondary">Each amount is shown in its original currency.</p>}
      <Card className="overflow-x-auto p-2 sm:p-5">
        <table className="w-full text-left text-sm max-[22rem]:text-xs">
          <thead>
            <tr>
              <th scope="col" className="p-3 max-sm:px-1.5">Measure</th>
              {items.map((item) => (
                <th scope="col" key={item.id} className="p-3 max-sm:px-1.5 text-right">
                  <Link href={"/dashboard/" + item.id} className="text-secondary hover:underline">
                    {countries[item.country].label} · {item.taxYear}
                  </Link>
                  <div className="mt-1 font-normal text-text-secondary">{profileLabels[item.profile]} · <SavedDate iso={item.createdAt} /></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border-subtle">
              <th scope="row" className="p-3 max-sm:px-1.5 font-medium">Input salary + bonus</th>
              {items.map((item) => <td key={item.id} className="p-3 max-sm:px-1.5 text-right">{moneyFor(item.country, item.inputAmount)}</td>)}
            </tr>
            {metrics.map(([field, label]) => (
              <tr key={field} className="border-t border-border-subtle">
                <th scope="row" className="p-3 max-sm:px-1.5 font-medium">{label}</th>
                {items.map((item) => <td key={item.id} className="p-3 max-sm:px-1.5 text-right">{moneyFor(item.country, item.result[field])}</td>)}
              </tr>
            ))}
            <tr className="border-t border-border-subtle">
              <th scope="row" className="p-3 max-sm:px-1.5 font-medium">Effective income-tax rate</th>
              {items.map((item) => <td key={item.id} className="p-3 max-sm:px-1.5 text-right">{item.result.effectiveTaxRate.toFixed(2)}%</td>)}
            </tr>
          </tbody>
        </table>
      </Card>
    </>
  );
}
