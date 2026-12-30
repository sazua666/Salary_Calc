import type { Country, TaxRuleSet } from "./engine/types";

/** The newest tax year already in effect on `today` (YYYY-MM-DD), or the earliest one if none has started. */
export function defaultRule<Rule extends Pick<TaxRuleSet, "country" | "effectiveFrom">>(rules: Rule[], country: Country, today: string): Rule | undefined {
  const byStart = rules.filter((rule) => rule.country === country)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
  return byStart.find((rule) => rule.effectiveFrom <= today) ?? byStart.at(-1);
}
