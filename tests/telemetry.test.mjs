import test from "node:test";
import assert from "node:assert/strict";
import { DEATH_CAUSES, EXTINCTION_LOG, GENERATION_DATA } from "../lib/telemetry.ts";

test("telemetry covers 25 generations numbered 1..25 in order", () => {
  assert.equal(GENERATION_DATA.length, 25);
  assert.deepEqual(
    GENERATION_DATA.map((row) => row.gen),
    Array.from({ length: 25 }, (_, index) => index + 1),
  );
});

test("survival stays inside 0..91 and never falls as generations advance", () => {
  let previous = -1;
  for (const row of GENERATION_DATA) {
    assert.ok(row.survival >= 0 && row.survival <= 91, `gen ${row.gen} survival ${row.survival} out of range`);
    assert.ok(Number.isInteger(row.survival));
    assert.ok(row.survival >= previous, `gen ${row.gen} survival dropped from ${previous} to ${row.survival}`);
    previous = row.survival;
  }
  assert.equal(GENERATION_DATA.at(-1).survival, 91);
});

test("fitness and desync counts are sane at both ends", () => {
  assert.ok(GENERATION_DATA.every((row) => row.fitness > 0 && row.fitness <= 999));
  assert.ok(GENERATION_DATA.every((row) => Number.isInteger(row.desyncs) && row.desyncs >= 0));
  assert.ok(GENERATION_DATA.at(-1).fitness > GENERATION_DATA[0].fitness);
});

test("death causes form a complete 100% breakdown", () => {
  assert.equal(DEATH_CAUSES.length, 4);
  assert.equal(
    DEATH_CAUSES.reduce((sum, cause) => sum + cause.value, 0),
    100,
  );
  assert.ok(DEATH_CAUSES.every((cause) => cause.label.length > 0 && /^#[0-9a-f]{6}$/i.test(cause.color)));
});

test("extinction log is well formed", () => {
  assert.equal(EXTINCTION_LOG.length, 5);
  const statuses = new Set(["rewound", "desynced", "archived"]);
  for (const entry of EXTINCTION_LOG) {
    assert.match(entry.time, /^\d{2}:\d{2}\.\d{2}$/);
    assert.ok(entry.gen >= 1);
    assert.ok(statuses.has(entry.status));
    assert.ok(entry.cause.length > 0 && entry.detail.length > 0);
  }
  assert.deepEqual(
    EXTINCTION_LOG.map((entry) => entry.gen),
    [1, 2, 3, 4, 5],
  );
});
