import { test } from "node:test";
import assert from "node:assert/strict";
import { calculationInputSchema } from "@/tax/engine/schemas";
import type { CalculationInput } from "@/tax/engine/types";
import { decodeCalculation, encodeCalculation, SHARE_PREFIX } from "./share-link";

const input: CalculationInput = {
  country: "india", taxYear: "2026-27", profile: "old", salary: 2400000.5, bonus: 100000, salaryBasis: "ctc",
  pf: { annualWages: 960000, capped: true }, ctcParts: { gratuity: 46176 },
  oldRegime: { section80C: 50000, hraReceived: 200000, rentPaid: 300000, basicPay: 960000, rentCity: "pune" },
};

test("a shared link restores every input", () => {
  const link = encodeCalculation(input);
  assert.match(link, /^#calc=[\w-]+$/);
  assert.deepEqual(decodeCalculation(link), calculationInputSchema.parse(input));
});

test("a shared link refuses anything outside the calculation inputs", () => {
  assert.throws(() => encodeCalculation({ ...input, notes: "private" } as CalculationInput));
  const wrap = (value: unknown) => SHARE_PREFIX + btoa(JSON.stringify(value));
  assert.equal(decodeCalculation(wrap({ ...input, notes: "private" })), null);
  assert.equal(decodeCalculation(wrap({ ...input, salary: -1 })), null);
  for (const hash of ["", "#main-content", SHARE_PREFIX, SHARE_PREFIX + "%%%", SHARE_PREFIX + "a".repeat(3000)]) {
    assert.equal(decodeCalculation(hash), null, hash.slice(0, 20));
  }
});
