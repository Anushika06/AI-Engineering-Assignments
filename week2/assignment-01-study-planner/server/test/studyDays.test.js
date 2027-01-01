import test from "node:test";
import assert from "node:assert/strict";
import { countStudyDays, dayRangeError } from "../utils/studyDays.js";

const today = new Date("2027-01-01T18:30:00Z");

test("a deadline four days away gives five inclusive days", () => {
  assert.equal(countStudyDays("2027-01-05", today), 5);
});

test("a deadline today gives a one day plan", () => {
  assert.equal(countStudyDays("2027-01-01", today), 1);
});

test("past and far deadlines are rejected", () => {
  assert.match(dayRangeError(countStudyDays("2026-12-31", today)), /passed/);
  assert.match(dayRangeError(countStudyDays("2027-01-31", today)), /30 days/);
  assert.equal(dayRangeError(countStudyDays("2027-01-30", today)), null);
});
