"use client";

import { useMemo, useState } from "react";
import {
  BUDGETS,
  DEFAULT_SPLICE,
  GENES,
  GENE_CLASSES,
  classColor,
  classLabel,
  type Gene,
  type GeneClassId,
} from "@/lib/genes";
import { AlertIcon, CheckIcon } from "./Icons";
import styles from "./SpliceMatrix.module.css";

type Filter = "all" | GeneClassId;

export default function SpliceMatrix() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(DEFAULT_SPLICE));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [announcement, setAnnouncement] = useState("");

  const activeGene = GENES.find((gene) => gene.id === activeId) ?? null;
  const totals = useMemo(() => {
    const base = { mass: 0, power: 0, neural: 0 };
    for (const gene of GENES) {
      if (!selected.has(gene.id)) continue;
      base.mass += gene.mass;
      base.power += gene.power;
      base.neural += gene.neural;
    }
    return base;
  }, [selected]);

  const overBudget = totals.mass > BUDGETS.mass || totals.power > BUDGETS.power || totals.neural > BUDGETS.neural;
  const visibleGenes = filter === "all" ? GENES : GENES.filter((gene) => gene.geneClass === filter);

  const toggleGene = (gene: Gene) => {
    setActiveId(gene.id);
    const next = new Set(selected);
    const removing = next.has(gene.id);
    if (removing) next.delete(gene.id);
    else next.add(gene.id);
    setSelected(next);
    setAnnouncement(
      `${gene.name} ${removing ? "removed from" : "spliced into"} the morphology. ${
        next.size
      } genes selected.`,
    );
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.side} aria-label="Morphology growth budget">
        <div className={styles.sideHead}>
          <p className="micro">Morphology budget</p>
          <p className={styles.sideCount}>
            <strong>{String(selected.size).padStart(2, "0")}</strong>
            <span>/ 128 genes selected</span>
          </p>
        </div>

        <div className={styles.meters}>
          <Meter label="Chassis mass" value={totals.mass} max={BUDGETS.mass} unit="kg" />
          <Meter label="Power draw" value={totals.power} max={BUDGETS.power} unit="kW" />
          <Meter label="Neural load" value={totals.neural} max={BUDGETS.neural} unit="nodes" />
        </div>

        {overBudget ? (
          <p className={styles.warning} role="alert">
            <AlertIcon size={13} />
            Splice exceeds the growth budget. Drop a gene before you lock this morphology.
          </p>
        ) : (
          <p className={styles.budgetNote}>
            <CheckIcon size={12} />
            Within budget. This morphology can be locked into the causal field.
          </p>
        )}

        <div className={styles.classes}>
          <div className={styles.classesHead}>
            <span className="micro">Gene classes</span>
            <span className="micro">count</span>
          </div>
          <ul>
            {GENE_CLASSES.map((entry) => {
              const count = GENES.filter((gene) => gene.geneClass === entry.id).length;
              return (
                <li key={entry.id}>
                  <span className={styles.classDot} style={{ background: entry.color }} aria-hidden="true" />
                  <span className={styles.className}>{entry.label}</span>
                  <span className={styles.classNote}>{entry.note}</span>
                  <span className={styles.classCount}>{count}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <a className={styles.sideCta} href="#access">
          Carry this morphology to playtest
          <span aria-hidden="true">→</span>
        </a>
      </aside>

      <div className={`${styles.matrix} panel`}>
        <div className={styles.matrixHead}>
          <div>
            <p className="micro">Gene library // build 0.9.4</p>
            <h3 className={styles.matrixTitle}>Splice matrix</h3>
          </div>
          <div className={styles.matrixMeta}>
            <span className="chip chip--live">128 genes</span>
            <span className={styles.matrixCount}>{selected.size} spliced</span>
          </div>
        </div>

        <div className={styles.filters} role="group" aria-label="Filter genes by class">
          <button
            type="button"
            className={styles.filter}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All <span>128</span>
          </button>
          {GENE_CLASSES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={styles.filter}
              aria-pressed={filter === entry.id}
              onClick={() => setFilter(entry.id)}
              style={{ "--gene": entry.color } as React.CSSProperties}
            >
              <i aria-hidden="true" />
              {entry.label}
            </button>
          ))}
        </div>

        <div
          className={styles.grid}
          role="group"
          aria-label={`${filter === "all" ? "All 128 genes" : `${classLabel(filter)} genes`}. Select a gene to splice or remove it.`}
        >
          {visibleGenes.map((gene) => {
            const isSelected = selected.has(gene.id);
            const isActive = activeId === gene.id;
            return (
              <button
                key={gene.id}
                type="button"
                className={styles.tile}
                style={{ "--gene": classColor(gene.geneClass) } as React.CSSProperties}
                data-selected={isSelected || undefined}
                data-active={isActive || undefined}
                aria-pressed={isSelected}
                aria-label={`${gene.name}, ${gene.code}, ${classLabel(gene.geneClass)} gene. ${
                  isSelected ? "Spliced" : "Not spliced"
                }. ${gene.effect} Costs ${gene.mass} kilograms, ${gene.power} kilowatts, ${gene.neural} neural nodes.`}
                title={`${gene.code} ${gene.name}`}
                onClick={() => toggleGene(gene)}
                onFocus={() => setActiveId(gene.id)}
                onMouseEnter={() => setActiveId(gene.id)}
              >
                <span className={styles.tilePrefix}>{gene.prefix}</span>
                <span className={styles.tileNum}>{gene.code.split("-")[1]}</span>
                <span className={styles.tileMarker} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className={styles.inspector}>
          {activeGene ? (
            <>
              <div className={styles.inspectBody}>
                <p className={styles.inspectEyebrow}>
                  <span style={{ background: classColor(activeGene.geneClass) }} aria-hidden="true" />
                  {classLabel(activeGene.geneClass)} trait // {activeGene.code}
                </p>
                <h4 className={styles.inspectTitle}>
                  {activeGene.name}
                  <span>{selected.has(activeGene.id) ? "SPLICED" : "IDLE"}</span>
                </h4>
                <p className={styles.inspectEffect}>{activeGene.effect}</p>
                <ul className={styles.costs} aria-label="Gene cost">
                  <li>{activeGene.mass} kg</li>
                  <li>{activeGene.power} kW</li>
                  <li>{activeGene.neural} neural</li>
                </ul>
              </div>
              <button
                type="button"
                className={`btn btn--sm ${selected.has(activeGene.id) ? "btn--ghost" : "btn--primary"}`}
                onClick={() => toggleGene(activeGene)}
              >
                {selected.has(activeGene.id) ? "Remove splice" : "Splice gene"}
              </button>
            </>
          ) : (
            <div className={styles.inspectorEmpty}>
              <span className={styles.emptyGlyph} aria-hidden="true">
                +
              </span>
              <div>
                <p className={styles.emptyTitle}>No gene selected</p>
                <p className={styles.emptyCopy}>
                  Hover, focus or tap a tile to read its mutation cost. Selecting it splices the trait into the current
                  morphology.
                </p>
              </div>
            </div>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </div>
  );
}

function Meter({ label, value, max, unit }: { label: string; value: number; max: number; unit: string }) {
  const over = value > max;
  const percent = Math.min(100, (value / max) * 100);
  return (
    <div className={styles.meter} data-over={over || undefined}>
      <div className={styles.meterHead}>
        <span>{label}</span>
        <span>
          <strong>{value}</strong> / {max} {unit}
        </span>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} of ${max} ${unit}`}
      >
        <span style={{ width: `${percent}%` }} aria-hidden="true" />
      </div>
    </div>
  );
}
