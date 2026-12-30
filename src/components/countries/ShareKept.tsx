import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries, profileLabels } from "@/tax/engine/schemas";
import type { TaxRuleSet } from "@/tax/engine/types";

const examples = {
  india: { salaries: [600000, 1200000, 2400000, 5000000, 10000000], leftOut: "before any provident fund" },
  usa: { salaries: [40000, 80000, 120000, 200000, 400000], leftOut: "before state and city taxes" },
  uk: { salaries: [20000, 40000, 80000, 120000, 200000], leftOut: "before any pension contribution" },
};

/** Take-home at five salaries, worked out from the given rule. */
export function ShareKept({ rule }: { rule: TaxRuleSet }) {
  const { label, currency, locale, profiles } = countries[rule.country];
  const { salaries, leftOut } = examples[rule.country];
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
  return (
    <Card className="p-5 sm:p-6">
      <table className="w-full text-left">
        <caption className="mb-4 text-left">
          <span className="flex items-center gap-3 text-lg font-semibold"><Flag country={rule.country} /> {label}, {rule.taxYear}</span>
          <span className="mt-1 block text-sm text-text-secondary">{profileLabels[profiles[0]]}, {leftOut}</span>
        </caption>
        <thead className="text-sm text-text-secondary">
          <tr><th scope="col" className="pb-2 font-medium">Salary</th><th scope="col" className="pb-2 text-right font-medium">Take-home</th><th scope="col" className="pb-2 text-right font-medium">You keep</th></tr>
        </thead>
        {salaries.map((salary) => {
          const { netAnnual } = calculateSalary({ country: rule.country, taxYear: rule.taxYear, profile: profiles[0], salary }, rule);
          const kept = (netAnnual / salary) * 100;
          return (
            <tbody key={salary} className="tabular-nums">
              <tr>
                <th scope="row" className="pt-3 font-medium">{money.format(salary)}</th>
                <td className="pt-3 text-right text-text-secondary">{money.format(netAnnual)}</td>
                <td className="pt-3 text-right font-semibold">{kept.toFixed(1)}%</td>
              </tr>
              <tr aria-hidden="true">
                <td colSpan={3} className="pt-1.5">
                  <div className="h-2 rounded-r bg-elevated"><div className="h-full rounded-r bg-primary" style={{ width: kept + "%" }} /></div>
                </td>
              </tr>
            </tbody>
          );
        })}
      </table>
    </Card>
  );
}
