import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanUsername } from "./username";

test("a username is trimmed and stored in lowercase", () => {
  assert.equal(cleanUsername(" Ravi_Kumar7 "), "ravi_kumar7");
  assert.equal(cleanUsername("abc"), "abc");
  assert.equal(cleanUsername("a".repeat(30)), "a".repeat(30));
});

test("a username that breaks the rules is refused", () => {
  for (const value of ["ab", "a".repeat(31), "ravi kumar", "ravi@example.com", "<b>ravi</b>", "राम", "ravi\nkumar", "", null, undefined, 123, ["ravi"]]) {
    assert.equal(cleanUsername(value), null, String(value));
  }
});
