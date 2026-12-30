import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanAmount, cursorAfter, groupAmount } from "./amount";

test("typed and pasted amounts are stored as plain numbers", () => {
  const cases = [["24,00,000", "2400000"], ["₹24,00,000.50", "2400000.50"], ["$120,000", "120000"], ["007", "7"], ["0", "0"], [".5", "0.5"], ["12.", "12."], ["1.2.345", "1.23"], ["abc", ""], ["", ""]];
  for (const [typed, stored] of cases) assert.equal(cleanAmount(typed), stored, typed);
});

test("amounts are grouped the way each country writes them", () => {
  assert.equal(groupAmount("2400000", "en-IN"), "24,00,000");
  assert.equal(groupAmount("120000", "en-US"), "120,000");
  assert.equal(groupAmount("80000.5", "en-GB"), "80,000.5");
  assert.equal(groupAmount("12.", "en-US"), "12.");
  assert.equal(groupAmount("", "en-US"), "");
});

test("the cursor stays behind the same digit", () => {
  assert.equal(cursorAfter("24,00,000", 3), 4);
  assert.equal(cursorAfter("24,00,000", 0), 0);
  assert.equal(cursorAfter("24,00,000", 7), 9);
  assert.equal(cursorAfter("5", 2), 1);
});
