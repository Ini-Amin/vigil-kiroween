import test from "node:test";
import assert from "node:assert/strict";
import { computeStatus, formatDuration } from "../src/schedule.js";

const base = {
  lastCheckIn: "2026-12-01T00:00:00.000Z",
  intervalDays: 7,
  graceDays: 3
};

test("protected before due date", () => {
  const status = computeStatus({ ...base, now: "2026-12-05T00:00:00.000Z" });
  assert.equal(status.state, "protected");
  assert.equal(status.dueAt, "2026-12-08T00:00:00.000Z");
  assert.equal(status.releaseAt, "2026-12-11T00:00:00.000Z");
});

test("grace starts exactly at due date", () => {
  const status = computeStatus({ ...base, now: "2026-12-08T00:00:00.000Z" });
  assert.equal(status.state, "grace");
  assert.equal(status.msUntilDue, 0);
});

test("released starts exactly at release date", () => {
  const status = computeStatus({ ...base, now: "2026-12-11T00:00:00.000Z" });
  assert.equal(status.state, "released");
  assert.equal(status.msUntilRelease, 0);
});

test("duration formatting stays compact", () => {
  assert.equal(formatDuration(0), "now");
  assert.equal(formatDuration(90 * 60 * 1000), "1h 30m");
  assert.equal(formatDuration(49 * 60 * 60 * 1000), "2d 1h");
});
