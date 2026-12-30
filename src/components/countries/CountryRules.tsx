import { Check, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { countryFacts, notModelled } from "@/tax/country-facts";
import { countries } from "@/tax/engine/schemas";
import type { TaxRuleSet } from "@/tax/engine/types";

export function CountryRuleCard({ rule }: { rule: TaxRuleSet }) {
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center gap-4">
        <Flag country={rule.country} className="h-8 w-12 rounded-md" />
        <div>
          <h2 className="text-xl font-semibold">{countries[rule.country].label}</h2>
          <p className="text-sm text-text-secondary">Tax year {rule.taxYear}, in {countries[rule.country].currency}</p>
        </div>
      </div>
      <ul className="mt-5 space-y-3 text-text-secondary">
        {countryFacts(rule).map((fact) => (
          <li key={fact} className="flex gap-3"><Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-primary" />{fact}</li>
        ))}
      </ul>
      <p className="inset-panel mb-3 mt-5 p-4 text-sm text-text-secondary">{notModelled[rule.country]}</p>
      <a href={rule.sourceUrl} target="_blank" rel="noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-semibold text-secondary hover:underline">
        {rule.sourceName} <ExternalLink size={16} aria-label="(opens in a new tab)" />
      </a>
    </Card>
  );
}

/** One card per country, filled from the rules in effect today. */
export function CountryRules({ rules }: { rules: TaxRuleSet[] }) {
  if (!rules.length) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-semibold">Tax rules unavailable</h2>
        <p className="mt-2 text-text-secondary">Reload the page in a moment to see the current rules.</p>
      </Card>
    );
  }
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {rules.map((rule) => <CountryRuleCard key={rule.country} rule={rule} />)}
    </div>
  );
}
