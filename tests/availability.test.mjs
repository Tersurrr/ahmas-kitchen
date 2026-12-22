import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDays, formatAvailability } from "../lib/availability.ts";

test("formats day lists the way customers read them", () => {
  assert.equal(formatDays([]), "");
  assert.equal(formatDays(null), "");
  assert.equal(formatDays([0, 1, 2, 3, 4, 5, 6]), "Every day");
  assert.equal(formatDays([1]), "Monday");
  assert.equal(formatDays([0, 6]), "Sat & Sun");
  assert.equal(formatDays([5, 1, 2, 3, 4]), "Mon–Fri");
  assert.equal(formatDays([1, 3, 5]), "Mon, Wed & Fri");
  assert.equal(formatDays([1, 2, 5, 6, 0]), "Mon, Tue & Fri–Sun");
});

test("joins days and time", () => {
  assert.equal(formatAvailability({ available_days: [6, 0], available_time: "8–11 AM" }), "Sat & Sun · 8–11 AM");
  assert.equal(formatAvailability({ available_days: [1], available_time: " " }), "Monday");
  assert.equal(formatAvailability({ available_time: "Mornings" }), "Mornings");
  assert.equal(formatAvailability({}), "");
});
