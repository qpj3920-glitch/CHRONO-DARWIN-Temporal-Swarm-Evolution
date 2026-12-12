import test from "node:test";
import assert from "node:assert/strict";
import { SwarmSim } from "../lib/sim.ts";

const snapshot = (sim) =>
  sim.agents.map((agent) => [agent.id, agent.x.toFixed(6), agent.y.toFixed(6), agent.progress.toFixed(6), agent.alive]);

test("the swarm is seeded, so two fresh runs stay identical", () => {
  const a = new SwarmSim();
  const b = new SwarmSim();
  assert.equal(a.agents.length, 64);
  for (let frame = 0; frame < 60; frame += 1) {
    a.update(1 / 60);
    b.update(1 / 60);
  }
  assert.deepEqual(snapshot(a), snapshot(b));
  assert.equal(a.t, b.t);
  assert.equal(a.desyncs, b.desyncs);
});

test("a long frame is split into the 1.2s budget instead of teleporting", () => {
  const sim = new SwarmSim();
  sim.update(5);
  assert.ok(sim.t > 0 && sim.t <= 1.2 + 1e-9, `t was ${sim.t}`);
});

test("agents stay inside the arena while running", () => {
  const sim = new SwarmSim();
  for (let frame = 0; frame < 120; frame += 1) sim.update(1 / 30);
  for (const agent of sim.agents) {
    assert.ok(agent.x >= 0 && agent.x <= 1, `agent ${agent.id} left the arena on x (${agent.x})`);
    assert.ok(agent.y >= 0 && agent.y <= 1, `agent ${agent.id} left the arena on y (${agent.y})`);
    assert.ok(Number.isFinite(agent.progress));
  }
});

test("locking a timeline advances the generation and archives a ghost", () => {
  const sim = new SwarmSim();
  for (let frame = 0; frame < 90; frame += 1) sim.update(1 / 30);
  const result = sim.lockTimeline();
  assert.equal(result.gen, 1);
  assert.equal(result.complete, false);
  assert.ok(result.fitness >= 0 && result.fitness <= 999);
  assert.ok(result.pathCount >= 1);
  assert.equal(sim.ghosts.length, 1);
  assert.equal(sim.gen, 2);
  assert.equal(sim.desyncs, 0);
});

test("five locks complete the run and the fifth reports completion", () => {
  const sim = new SwarmSim();
  let last;
  for (let loop = 0; loop < 5; loop += 1) {
    for (let frame = 0; frame < 30; frame += 1) sim.update(1 / 30);
    last = sim.lockTimeline();
  }
  assert.equal(last.complete, true);
  assert.equal(sim.complete, true);
  assert.equal(sim.ghosts.length, 5);
  const before = sim.t;
  sim.update(1);
  assert.equal(sim.t, before, "a completed run must not keep advancing");
});

test("rewind clears the run state but keeps the seed deterministic", () => {
  const sim = new SwarmSim();
  for (let frame = 0; frame < 30; frame += 1) sim.update(1 / 30);
  sim.desyncs = 3;
  sim.rewind();
  assert.equal(sim.desyncs, 0);
  assert.equal(sim.bestFitness, 0);
  assert.deepEqual(snapshot(sim), snapshot(new SwarmSim()));
});

test("fitness is clamped to 0..999 across the whole progress range", () => {
  const sim = new SwarmSim();
  for (const progress of [0, 0.25, 0.5, 0.75, 1, 1.5]) {
    for (const desyncs of [0, 4, 40]) {
      const value = sim.fitness(progress, desyncs);
      assert.ok(Number.isInteger(value));
      assert.ok(value >= 0 && value <= 999, `fitness(${progress}, ${desyncs}) = ${value}`);
    }
  }
  assert.equal(sim.fitness(1, 0), 980);
});
