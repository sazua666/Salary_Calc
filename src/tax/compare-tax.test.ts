import { test } from "node:test";
import assert from "node:assert/strict";
import { seedConfigurations } from "@/tax/data/tax-rules";
import { taxShares } from "./compare-tax";
import { incomeHistory } from "@/tax/data/world-bank";

test("tax shares match hand-checked salaries of equal buying power", () => {
  const rules = [["india", "2026-27"], ["usa", "2026"]].map(([country, taxYear]) => {
    const config = seedConfigurations.find((item) => item.country === country && item.taxYear === taxYear);
    assert.ok(config);
    return { ...config, id: "test", version: 1 };
  });
  const points = taxShares(rules);
  // ₹11,97,076 is below the new-regime rebate limit. $120,000 keeps $93,250.
  assert.equal(points.find(({ x }) => x === 60000)?.india, 0);
  assert.equal(points.find(({ x }) => x === 120000)?.usa, 22.3);
  assert.equal(points[0].uk, undefined);
});

test("income history has a figure for every country and year", () => {
  assert.deepEqual([incomeHistory[0].x, incomeHistory.at(-1)?.x], [2010, 2025]);
  for (const point of incomeHistory) assert.ok(point.india && point.usa && point.uk);
});
