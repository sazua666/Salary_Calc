import { calculateSalary } from "@/tax/engine/calculate-salary";
import { countries } from "./engine/schemas";
import type { Country, TaxRuleSet } from "./engine/types";
import { localPerDollar } from "@/tax/data/world-bank";

const salaries = Array.from({ length: 39 }, (_, index) => 10000 + index * 5000);

export type ComparePoint = { x: number } & Partial<Record<Country, number>>;

/** Percent of salary taken by income tax and employee contributions, at salaries with equal buying power. */
export function taxShares(rules: TaxRuleSet[]): ComparePoint[] {
  return salaries.map((x) => {
    const point: ComparePoint = { x };
    for (const rule of rules) {
      const salary = Math.round(x * localPerDollar[rule.country]);
      const { netAnnual } = calculateSalary({ country: rule.country, taxYear: rule.taxYear, profile: countries[rule.country].profiles[0], salary }, rule);
      point[rule.country] = Math.round((1 - netAnnual / salary) * 1000) / 10;
    }
    return point;
  });
}
