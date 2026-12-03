import test from "node:test";
import assert from "node:assert/strict";
import { computeStatus, formatDuration } from "../src/schedule.js";

const base = {
  lastCheckIn: "2026-12-01T00:00:00.000Z",
  intervalDays: 7,
  graceDays: 3
};

const MS = 1;
const DAY_MS = 24 * 60 * 60 * 1000;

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

test("one millisecond before due date is still protected", () => {
  const status = computeStatus({ ...base, now: "2026-12-07T23:59:59.999Z" });
  assert.equal(status.state, "protected");
  assert.equal(status.msUntilDue, MS);
});

test("one millisecond before release date is still grace", () => {
  const status = computeStatus({ ...base, now: "2026-12-10T23:59:59.999Z" });
  assert.equal(status.state, "grace");
  assert.equal(status.msUntilRelease, MS);
});

test("zero grace days releases at the due instant with no grace state", () => {
  const input = { ...base, graceDays: 0 };
  assert.equal(computeStatus({ ...input, now: "2026-12-07T23:59:59.999Z" }).state, "protected");
  assert.equal(computeStatus({ ...input, now: "2026-12-08T00:00:00.000Z" }).state, "released");
});

// Seeded generator so every property case is reproducible.
function makeRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function randInt(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

test("property: due and release boundaries hold for random intervals, grace periods, and check-in times", () => {
  const rand = makeRandom(20261201);
  const epoch = Date.UTC(2020, 0, 1);
  const span = Date.UTC(2035, 0, 1) - epoch;

  for (let i = 0; i < 1000; i++) {
    const lastMs = epoch + Math.floor(rand() * span);
    const intervalDays = randInt(rand, 1, 90);
    const graceDays = randInt(rand, 0, 60);
    const last = new Date(lastMs).toISOString();
    const dueMs = lastMs + intervalDays * DAY_MS;
    const releaseMs = dueMs + graceDays * DAY_MS;
    const input = { lastCheckIn: last, intervalDays, graceDays };
    const label = JSON.stringify(input);

    const atDue = computeStatus({ ...input, now: new Date(dueMs).toISOString() });
    assert.equal(atDue.dueAt, new Date(dueMs).toISOString(), label);
    assert.equal(atDue.releaseAt, new Date(releaseMs).toISOString(), label);
    assert.equal(atDue.state, graceDays > 0 ? "grace" : "released", label);
    assert.equal(atDue.msUntilDue, 0, label);

    const justBeforeDue = computeStatus({ ...input, now: new Date(dueMs - MS).toISOString() });
    assert.equal(justBeforeDue.state, "protected", label);
    assert.equal(justBeforeDue.msUntilDue, MS, label);
    assert.ok(justBeforeDue.progress < 1, label);

    const atRelease = computeStatus({ ...input, now: new Date(releaseMs).toISOString() });
    assert.equal(atRelease.state, "released", label);
    assert.equal(atRelease.msUntilRelease, 0, label);

    const justBeforeRelease = computeStatus({ ...input, now: new Date(releaseMs - MS).toISOString() });
    if (graceDays > 0) {
      assert.equal(justBeforeRelease.state, "grace", label);
      assert.equal(justBeforeRelease.msUntilRelease, MS, label);
    } else {
      assert.equal(justBeforeRelease.state, "protected", label);
    }
  }
});

test("property: state only moves forward across a sampled timeline", () => {
  const rand = makeRandom(7);
  const order = { protected: 0, grace: 1, released: 2 };

  for (let i = 0; i < 200; i++) {
    const intervalDays = randInt(rand, 1, 30);
    const graceDays = randInt(rand, 0, 30);
    const input = { lastCheckIn: "2026-01-01T00:00:00.000Z", intervalDays, graceDays };
    const startMs = Date.parse(input.lastCheckIn);
    const endMs = startMs + (intervalDays + graceDays + 5) * DAY_MS;
    let previous = -1;

    for (let t = startMs; t <= endMs; t += DAY_MS / 4) {
      const { state } = computeStatus({ ...input, now: new Date(t).toISOString() });
      assert.ok(order[state] >= previous, `${JSON.stringify(input)} regressed at ${t}`);
      previous = order[state];
    }
  }
});

test("duration formatting stays compact", () => {
  assert.equal(formatDuration(0), "now");
  assert.equal(formatDuration(90 * 60 * 1000), "1h 30m");
  assert.equal(formatDuration(49 * 60 * 60 * 1000), "2d 1h");
});
