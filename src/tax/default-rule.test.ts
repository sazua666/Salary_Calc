import { test } from "node:test";
import assert from "node:assert/strict";
import { seedConfigurations } from "../../prisma/tax-data";
import { defaultRule } from "./default-rule";

test("the default tax year follows the date, not the newest published year", () => {
  const year = (country: "india" | "usa" | "uk", today: string) => defaultRule(seedConfigurations, country, today)?.taxYear;
  assert.equal(year("usa", "2026-12-31"), "2026");
  assert.equal(year("usa", "2027-01-01"), "2027");
  assert.equal(year("india", "2026-03-31"), "2025-26");
  assert.equal(year("india", "2026-04-01"), "2026-27");
  assert.equal(year("uk", "2026-04-05"), "2025-26");
  assert.equal(year("uk", "2026-04-06"), "2026-27");
  assert.equal(year("usa", "2020-01-01"), "2025");
  assert.equal(defaultRule([], "usa", "2027-01-01"), undefined);
});
