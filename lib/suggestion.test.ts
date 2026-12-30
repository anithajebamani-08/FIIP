import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSuggestion } from "./suggestion.ts";

test('"High" is kept', () => {
  assert.deepEqual(checkSuggestion({ priority: "High" }), { priority: "High" });
});

test('"URGENT" is dropped', () => {
  assert.equal(checkSuggestion({ priority: "URGENT" }), null);
});

test("no answer gives nothing", () => {
  assert.equal(checkSuggestion(null), null);
  assert.equal(checkSuggestion(undefined), null);
  assert.equal(checkSuggestion({}), null);
});
