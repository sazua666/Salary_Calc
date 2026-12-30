import "dotenv/config";
import { db } from "../src/lib/server/db";
import { seedRule } from "../src/lib/server/tax-rules";
import { seedConfigurations } from "../src/tax/data/tax-rules";

async function main() {
  for (const rules of seedConfigurations) {
    const created = await seedRule(rules);
    console.log(rules.country + " " + rules.taxYear + (created ? " seeded" : " already has a rule version"));
  }
}

main().catch((error: unknown) => {
  console.error("Tax seed failed.", error instanceof Error ? error.name : "UnknownError");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
