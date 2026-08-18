import assert from "node:assert/strict";
import test from "node:test";
import { parseCompany } from "../lib/company";

const valid = { id: "c_1", name: "Name", category: "Category", city: "City", address: "Address", rating: "4.5", reviews_count: "10" };

test("normalizes a comma rating", () => {
  const result = parseCompany({ ...valid, rating: "4,5" });
  assert.equal(result.company?.rating, 4.5);
});

test("rejects a rating outside the expected range", () => {
  assert.match(parseCompany({ ...valid, rating: "7.2" }).reason ?? "", /invalid rating/);
});

test("rejects a fractional reviews count", () => {
  assert.match(parseCompany({ ...valid, reviews_count: "45.5" }).reason ?? "", /invalid reviews_count/);
});

test("rejects a missing reviews count", () => {
  assert.match(parseCompany({ ...valid, reviews_count: "" }).reason ?? "", /missing required field: reviews_count/);
});
