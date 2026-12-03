import { test } from "node:test";
import assert from "node:assert/strict";
import { seedConfigurations } from "../../../prisma/tax-data";
import { calculateSalary } from "./calculateSalary";
import { calculationInputSchema, taxConfigurationSchema } from "./schemas";
import type { CalculationInput } from "./types";

function estimate(input: CalculationInput) {
  const config = seedConfigurations.find((item) => item.country === input.country && item.taxYear === input.taxYear);
  assert.ok(config);
  return calculateSalary(input, { ...config, id: "test", version: 1 });
}

test("every seeded year passes the publication validator", () => {
  assert.equal(seedConfigurations.length, 6);
  for (const config of seedConfigurations) assert.doesNotThrow(() => taxConfigurationSchema.parse(config));
});

test("India uses the selected regime, rebate and marginal relief before cess", () => {
  const base = { country: "india", profile: "new", taxYear: "2026-27" } as const;
  assert.equal(estimate({ ...base, salary: 1275000 }).incomeTax, 0);
  assert.equal(estimate({ ...base, salary: 1285000 }).incomeTax, 10400);
  assert.equal(estimate({ ...base, salary: 1500000 }).incomeTax, 97500);
  assert.equal(estimate({ ...base, profile: "old", salary: 550000 }).incomeTax, 0);
});

test("India uses wage cap and removes employer PF from CTC exactly once", () => {
  const result = estimate({
    country: "india", profile: "new", taxYear: "2026-27", salary: 1200000,
    salaryBasis: "ctc", bonus: 50000, pf: { annualWages: 450000, capped: true },
  });
  assert.equal(result.grossAnnual, 1228400);
  assert.equal(result.employeeContributions, 21600);
  assert.equal(result.employerContributions, 21600);
  assert.equal(result.netAnnual, 1206800);
});

test("India caps the surcharge rise immediately above the 5 million threshold", () => {
  const base = { country: "india", profile: "new", taxYear: "2026-27" } as const;
  const before = estimate({ ...base, salary: 5075000 });
  const after = estimate({ ...base, salary: 5076000 });
  assert.equal(after.incomeTax - before.incomeTax, 1040);
});

test("US selects the year and filing status and caps Social Security", () => {
  const base = { country: "usa", profile: "single", taxYear: "2026" } as const;
  const at100k = estimate({ ...base, salary: 100000 });
  assert.equal(at100k.taxableIncome, 83900);
  assert.equal(at100k.incomeTax, 13170);
  assert.equal(at100k.socialTaxes, 7650);
  assert.equal(estimate({ ...base, taxYear: "2025", salary: 100000 }).incomeTax, 13449);
  assert.equal(estimate({ ...base, profile: "joint", salary: 100000 }).incomeTax, 7640);
  assert.equal(estimate({ ...base, salary: 250000 }).socialTaxes, 15514);
});

test("UK tapers the allowance and uses Scottish bands only for Scottish taxpayers", () => {
  const base = { country: "uk", profile: "standard", taxYear: "2026-27" } as const;
  const result = estimate({ ...base, salary: 110000 });
  assert.equal(result.taxableIncome, 102430);
  assert.equal(result.incomeTax, 33432);
  assert.equal(result.socialTaxes, 4210.6);
  assert.equal(estimate({ ...base, profile: "scotland", salary: 30000 }).incomeTax, 3451.07);
});

test("the calculator rejects invalid amounts and totals zero income safely", () => {
  const input = { country: "usa", profile: "single", taxYear: "2026", salary: 0 } as const;
  assert.equal(estimate(input).effectiveTaxRate, 0);
  assert.ok(!calculationInputSchema.safeParse({ ...input, salary: -1 }).success);
  assert.ok(!calculationInputSchema.safeParse({ ...input, salary: 10.001 }).success);
  assert.ok(!calculationInputSchema.safeParse({ ...input, profile: "old" }).success);
});
