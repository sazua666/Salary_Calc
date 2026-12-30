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
  assert.equal(seedConfigurations.length, 7);
  for (const config of seedConfigurations) assert.doesNotThrow(() => taxConfigurationSchema.parse(config));
});

test("published take-home figures stay fixed", () => {
  const cases: [CalculationInput, number][] = [
    [{ country: "india", taxYear: "2026-27", profile: "new", salary: 2400000 }, 2107500],
    [{ country: "india", taxYear: "2026-27", profile: "new", salary: 1275000 }, 1275000],
    [{ country: "india", taxYear: "2026-27", profile: "new", salary: 1285000 }, 1274600],
    [{ country: "india", taxYear: "2026-27", profile: "new", salary: 6000000 }, 4447020],
    [{ country: "india", taxYear: "2026-27", profile: "old", salary: 6000000 }, 4172460],
    [{ country: "usa", taxYear: "2026", profile: "single", salary: 120000 }, 93250],
    [{ country: "uk", taxYear: "2026-27", profile: "standard", salary: 80000 }, 56957.4],
  ];
  for (const [input, netAnnual] of cases) {
    assert.equal(estimate(input).netAnnual, netAnnual, input.country + " " + input.profile + " " + input.salary);
  }
  const relief = estimate({ country: "india", taxYear: "2026-27", profile: "new", salary: 1285000 });
  assert.equal(relief.breakdown.find((line) => line.id === "tax")?.amount, 10000);
  assert.equal(relief.breakdown.find((line) => line.id === "cess")?.amount, 400);
});

test("India uses the selected regime, rebate and marginal relief before cess", () => {
  const base = { country: "india", profile: "new", taxYear: "2026-27" } as const;
  assert.equal(estimate({ ...base, salary: 1275000 }).incomeTax, 0);
  assert.equal(estimate({ ...base, salary: 1285000 }).incomeTax, 10400);
  assert.equal(estimate({ ...base, salary: 1500000 }).incomeTax, 97500);
  assert.equal(estimate({ ...base, profile: "old", salary: 550000 }).incomeTax, 0);
});

test("India uses wage cap and removes employer PF from CTC exactly once", () => {
  const input = {
    country: "india", profile: "new", salary: 1200000,
    salaryBasis: "ctc", bonus: 50000, pf: { annualWages: 450000, capped: true },
  } as const;
  const earlier = estimate({ ...input, taxYear: "2025-26" });
  assert.equal(earlier.grossAnnual, 1228400);
  assert.equal(earlier.employeeContributions, 21600);
  assert.equal(earlier.employerContributions, 21600);
  assert.equal(earlier.netAnnual, 1206800);
  // The ceiling is 25,000 a month in 2026-27, so 12% of 300,000 on each side.
  const current = estimate({ ...input, taxYear: "2026-27" });
  assert.equal(current.employerContributions, 36000);
  assert.equal(current.grossAnnual, 1214000);
  assert.equal(current.netAnnual, 1178000);
});

test("India removes gratuity and other non-cash parts from CTC", () => {
  const input = {
    country: "india", profile: "new", taxYear: "2026-27", salary: 2000000, salaryBasis: "ctc",
    pf: { annualWages: 800000, capped: true }, ctcParts: { gratuity: 38480, otherNonCash: 20000 },
  } as const;
  const result = estimate(input);
  assert.equal(result.grossAnnual, 2000000 - 36000 - 38480 - 20000);
  assert.equal(result.breakdown.find((line) => line.id === "gratuity")?.amount, 38480);
  assert.equal(result.breakdown.find((line) => line.id === "non-cash")?.amount, 20000);
  const issue = (value: unknown) => calculationInputSchema.safeParse(value).error?.issues[0]?.path[0];
  assert.equal(issue({ ...input, ctcParts: { gratuity: 1200001 } }), "ctcParts");
  assert.equal(issue({ ...input, salaryBasis: "gross" }), "salaryBasis");
  assert.equal(issue({ ...input, additionalDeductions: 2000001 }), "additionalDeductions");
});

test("inputs saved before CTC parts existed still parse and calculate the same", () => {
  const saved = JSON.parse('{"country":"india","taxYear":"2025-26","profile":"new","salary":1200000,"bonus":50000,"additionalDeductions":0,"salaryBasis":"ctc","pf":{"annualWages":450000,"capped":true}}');
  assert.deepEqual(calculationInputSchema.parse(saved), saved);
  assert.equal(estimate(saved).netAnnual, 1206800);
});

test("old regime 80C stops at the statutory limit and shares it with employee PF", () => {
  const base = { country: "india", profile: "old", salary: 1500000 } as const;
  for (const taxYear of ["2025-26", "2026-27"]) {
    const without = estimate({ ...base, taxYear });
    const at = (section80C: number) => estimate({ ...base, taxYear, oldRegime: { section80C } });
    assert.equal(without.taxableIncome, 1450000);
    assert.equal(at(100000).taxableIncome, 1350000);
    assert.equal(at(150000).taxableIncome, 1300000);
    assert.equal(at(400000).taxableIncome, 1300000);
    // 1,50,000 less taxable income at 30% plus 4% cess.
    assert.equal(at(400000).netAnnual - without.netAnnual, 46800);
    assert.equal(at(400000).grossAnnual, 1500000);
  }
  const pf = { annualWages: 900000, capped: false };
  const withPf = estimate({ ...base, taxYear: "2026-27", pf, oldRegime: { section80C: 100000 } });
  assert.equal(withPf.employeeContributions, 108000);
  assert.equal(withPf.breakdown.find((line) => line.id === "80c")?.amount, 150000);
  assert.equal(estimate({ ...base, taxYear: "2026-27", pf }).breakdown.find((line) => line.id === "80c")?.amount, 108000);
  assert.equal(estimate({ ...base, profile: "new", taxYear: "2026-27", pf }).taxableIncome, 1425000);
});

test("HRA exemption is the least of the three limits and follows each year's city list", () => {
  const exempt = (taxYear: string, oldRegime: NonNullable<CalculationInput["oldRegime"]>) =>
    estimate({ country: "india", profile: "old", taxYear, salary: 1500000, oldRegime })
      .breakdown.find((line) => line.id === "hra")?.amount ?? 0;
  const home = { basicPay: 600000, hraReceived: 350000, rentPaid: 480000 };
  // Rent above a tenth of pay is 4,20,000, so 50% (3,00,000) or 40% (2,40,000) of pay is the least.
  assert.equal(exempt("2025-26", { ...home, rentCity: "mumbai" }), 300000);
  assert.equal(exempt("2025-26", { ...home, rentCity: "bengaluru" }), 240000);
  assert.equal(exempt("2026-27", { ...home, rentCity: "bengaluru" }), 300000);
  assert.equal(exempt("2026-27", { ...home, rentCity: "other" }), 240000);
  assert.equal(exempt("2026-27", { ...home, hraReceived: 200000, rentCity: "delhi" }), 200000);
  assert.equal(exempt("2026-27", { ...home, rentPaid: 180000, rentCity: "delhi" }), 120000);
  assert.equal(exempt("2026-27", { ...home, rentPaid: 60000, rentCity: "delhi" }), 0);
  assert.equal(exempt("2026-27", { hraReceived: 350000, rentPaid: 480000, rentCity: "delhi" }), 0);
});

test("80C and HRA inputs are limited to the old regime and to the salary entered", () => {
  const input = { country: "india", taxYear: "2026-27", profile: "old", salary: 1000000 };
  const paths = (value: unknown) => calculationInputSchema.safeParse(value).error?.issues.map((issue) => issue.path.join("."));
  assert.deepEqual(paths({ ...input, profile: "new", oldRegime: { section80C: 1 } }), ["profile"]);
  assert.deepEqual(paths({ ...input, oldRegime: { basicPay: 700000, hraReceived: 300001 } }), ["oldRegime.basicPay"]);
  assert.deepEqual(paths({ ...input, oldRegime: { section80C: -1 } }), ["oldRegime.section80C"]);
});

test("rule versions published before the 80C and HRA limits existed keep their results", () => {
  const config = structuredClone(seedConfigurations.find((item) => item.country === "india" && item.taxYear === "2026-27"));
  assert.ok(config?.settings.profiles.old);
  delete config.settings.profiles.old.section80CLimit;
  delete config.settings.profiles.old.hra;
  assert.doesNotThrow(() => taxConfigurationSchema.parse(config));
  const input = { country: "india", taxYear: "2026-27", profile: "old", salary: 1500000, pf: { annualWages: 300000, capped: true } } as const;
  assert.equal(calculateSalary(input, { ...config, id: "old", version: 1 }).taxableIncome, 1450000);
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

test("US 2027 matches the cumulative tax printed in Rev. Proc. 2026-35", () => {
  // [profile, standard deduction, taxable income at the start of a band, tax at that point]
  const rows: ["single" | "joint" | "separate" | "head", number, [number, number][]][] = [
    ["joint", 33200, [[25600, 2560], [104050, 11974], [218250, 37098], [416650, 84714], [529100, 120698], [793650, 213290.5]]],
    ["head", 24925, [[18250, 1825], [69650, 7993], [109100, 16672], [208300, 40480], [264550, 58480], [661350, 197360]]],
    ["single", 16600, [[12800, 1280], [52025, 5987], [109125, 18549], [208325, 42357], [264550, 60349], [661375, 199237.75]]],
    ["separate", 16600, [[12800, 1280], [52025, 5987], [109125, 18549], [208325, 42357], [264550, 60349], [396825, 106645.25]]],
  ];
  for (const [profile, deduction, points] of rows) {
    for (const [taxable, tax] of points) {
      const result = estimate({ country: "usa", taxYear: "2027", profile, salary: taxable + deduction });
      assert.equal(result.taxableIncome, taxable, profile);
      assert.equal(result.incomeTax, tax, profile + " " + taxable);
    }
    // 37% applies above the last threshold.
    const [top, topTax] = points[5];
    assert.equal(estimate({ country: "usa", taxYear: "2027", profile, salary: top + deduction + 1000 }).incomeTax, topTax + 370);
  }
  const line = estimate({ country: "usa", taxYear: "2027", profile: "single", salary: 200000 }).breakdown.find((item) => item.id === "social-security");
  assert.equal(line?.amount, 11922.6);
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
  assert.deepEqual(calculationInputSchema.safeParse({ ...input, salary: -1 }).error?.issues.map((issue) => issue.path[0]), ["salary"]);
  assert.ok(!calculationInputSchema.safeParse({ ...input, salary: 10.001 }).success);
  assert.ok(!calculationInputSchema.safeParse({ ...input, profile: "old" }).success);
});
