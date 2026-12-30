import "dotenv/config";
import { isDeepStrictEqual } from "node:util";
import { db } from "../src/lib/server/db";
import { findActiveRule, publishRule, RuleConflict } from "../src/lib/server/tax-rules";
import { countrySchema, taxConfigurationSchema, taxYearSchema } from "../src/tax/engine/schemas";
import { seedConfigurations } from "../src/tax/data/tax-rules";

// Usage: npm run db:publish -- india 2026-27 [--yes]
async function main() {
  const country = countrySchema.parse(process.argv[2]);
  const taxYear = taxYearSchema.parse(process.argv[3]);
  const seed = seedConfigurations.find((item) => item.country === country && item.taxYear === taxYear);
  if (!seed) throw new RuleConflict("No rules for " + country + " " + taxYear + " in src/tax/data/tax-rules.ts.");
  const next = taxConfigurationSchema.parse(seed);
  const active = await findActiveRule(country, taxYear);
  if (active) {
    const current = Object.fromEntries(Object.entries(active).filter(([key]) => key in next));
    if (isDeepStrictEqual(current, next)) return console.log("Version " + active.version + " already matches. Nothing to publish.");
  }
  const change = active ? "replaces version " + active.version : "has no active version yet";
  if (!process.argv.includes("--yes")) return console.log(country + " " + taxYear + " " + change + ". Add --yes to publish.");
  const published = await publishRule(next, active?.version);
  console.log("Published " + country + " " + taxYear + " version " + published.version + ".");
}

main().catch((error: unknown) => {
  console.error(error instanceof RuleConflict ? error.message : "Publish failed. Check the arguments and the database connection.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
