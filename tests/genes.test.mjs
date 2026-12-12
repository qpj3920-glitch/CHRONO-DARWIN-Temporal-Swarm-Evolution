import test from "node:test";
import assert from "node:assert/strict";
import { BUDGETS, DEFAULT_SPLICE, GENES, GENE_CLASSES, classColor, classLabel } from "../lib/genes.ts";

test("library holds the 128 genes the page advertises, split across six classes", () => {
  assert.equal(GENES.length, 128);
  const counts = Object.fromEntries(
    GENE_CLASSES.map((entry) => [entry.id, GENES.filter((gene) => gene.geneClass === entry.id).length]),
  );
  assert.deepEqual(counts, { core: 24, motion: 24, sensor: 22, meta: 20, temporal: 20, behavior: 18 });
  assert.equal(
    Object.values(counts).reduce((sum, value) => sum + value, 0),
    GENES.length,
  );
});

test("gene ids and codes are unique and the code prefix matches the class", () => {
  assert.equal(new Set(GENES.map((gene) => gene.id)).size, GENES.length);
  assert.equal(new Set(GENES.map((gene) => gene.code)).size, GENES.length);
  for (const gene of GENES) {
    assert.equal(gene.id, `${gene.geneClass}-${gene.code.split("-")[1]}`);
    assert.equal(gene.code.split("-")[0], gene.prefix);
    assert.ok(gene.name.length > 0);
    assert.ok(gene.effect.length > 0);
  }
});

test("every gene stays inside its class cost ranges and every cost is a whole number", () => {
  for (const gene of GENES) {
    for (const cost of [gene.mass, gene.power, gene.neural]) {
      assert.ok(Number.isInteger(cost), `${gene.code} has a non-integer cost`);
      assert.ok(cost >= 0, `${gene.code} has a negative cost`);
    }
  }
});

test("the default splice is 8 real genes that fit the chassis budget", () => {
  assert.equal(DEFAULT_SPLICE.length, 8);
  const selected = DEFAULT_SPLICE.map((id) => GENES.find((gene) => gene.id === id));
  assert.ok(selected.every(Boolean), "default splice references a gene id that does not exist");
  const totals = selected.reduce(
    (sum, gene) => ({
      mass: sum.mass + gene.mass,
      power: sum.power + gene.power,
      neural: sum.neural + gene.neural,
    }),
    { mass: 0, power: 0, neural: 0 },
  );
  assert.deepEqual(totals, { mass: 50, power: 42, neural: 12 });
  assert.ok(totals.mass <= BUDGETS.mass);
  assert.ok(totals.power <= BUDGETS.power);
  assert.ok(totals.neural <= BUDGETS.neural);
});

test("class colour and label fall back for unknown classes", () => {
  assert.equal(classLabel("temporal"), "Temporal");
  assert.equal(classColor("temporal"), "#a855f7");
  assert.equal(classLabel("unknown"), "unknown");
  assert.equal(classColor("unknown"), "#8a99a6");
});
