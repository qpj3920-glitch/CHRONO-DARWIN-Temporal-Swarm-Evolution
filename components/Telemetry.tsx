"use client";

import { useMemo, useState } from "react";
import { DEATH_CAUSES, EXTINCTION_LOG, GENERATION_DATA } from "@/lib/telemetry";
import styles from "./Telemetry.module.css";

const CHART_MAX = 1000;

const statusLabel = {
  rewound: "Rewound",
  desynced: "Desync",
  archived: "Archived",
} as const;

const statusClass = {
  rewound: "chip--warn",
  desynced: "chip--danger",
  archived: "",
} as const;

export default function Telemetry() {
  const [index, setIndex] = useState(18);
  const selected = GENERATION_DATA[index];
  const last = GENERATION_DATA[GENERATION_DATA.length - 1];
  const first = GENERATION_DATA[0];

  const { line, area } = useMemo(() => {
    const points = GENERATION_DATA.map((datum, pointIndex) => {
      const x = (pointIndex / (GENERATION_DATA.length - 1)) * 100;
      const y = 100 - (datum.fitness / CHART_MAX) * 100;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    });
    return {
      line: `M ${points.join(" L ")}`,
      area: `M 0,100 L ${points.join(" L ")} L 100,100 Z`,
    };
  }, []);

  const markerX = (index / (GENERATION_DATA.length - 1)) * 100;
  const markerY = 100 - (selected.fitness / CHART_MAX) * 100;
  const progress = (index / (GENERATION_DATA.length - 1)) * 100;

  return (
    <div className={styles.root}>
      <dl className={styles.statsStrip}>
        <div>
          <dt>Fitness uplift</dt>
          <dd>
            {((last.fitness / first.fitness) * 1).toFixed(1)}×<span>gen 01 → 25</span>
          </dd>
        </div>
        <div>
          <dt>Peak fitness</dt>
          <dd>
            {last.fitness}
            <span>gen 25 / basin 04</span>
          </dd>
        </div>
        <div>
          <dt>Population survival</dt>
          <dd>
            {last.survival}%<span>64 runners / gen 25</span>
          </dd>
        </div>
        <div>
          <dt>Variants screened</dt>
          <dd>
            3,912
            <span>across 25 locked layers</span>
          </dd>
        </div>
      </dl>

      <div className={styles.layout}>
        <figure className={`${styles.chartPanel} panel`}>
          <div className={styles.chartHead}>
            <div>
              <p className="micro">Fitness / generation</p>
              <h3 className={styles.chartTitle}>The lineage learns the arena.</h3>
            </div>
            <span className="chip">Simulated review run</span>
          </div>

          <div className={styles.readout} aria-hidden="true">
            <span className={styles.readoutGen}>GEN {String(selected.gen).padStart(2, "0")}</span>
            <span className={styles.readoutValue}>
              {selected.fitness}
              <em>fitness</em>
            </span>
            <span className={styles.readoutMeta}>
              {selected.desyncs === 0 ? "no desync" : `${selected.desyncs} desync${selected.desyncs === 1 ? "" : "s"}`}{" "}
              <i>/</i> {selected.survival}% survival
            </span>
          </div>

          <div className={styles.plotRow}>
            <div className={styles.yAxis} aria-hidden="true">
              <span>1000</span>
              <span>750</span>
              <span>500</span>
              <span>250</span>
              <span>0</span>
            </div>
            <div className={styles.plot}>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={styles.svg}
                role="img"
                aria-label={`Fitness curve across 25 generations. Starts at ${first.fitness} and peaks at ${last.fitness}. Selected generation ${selected.gen} scores ${selected.fitness}.`}
              >
                <defs>
                  <linearGradient id="fitnessFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6cf0c2" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6cf0c2" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="fitnessStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="60%" stopColor="#6cf0c2" />
                    <stop offset="100%" stopColor="#9aeaff" />
                  </linearGradient>
                </defs>
                {[0, 25, 50, 75, 100].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="100"
                    y2={y}
                    stroke="rgba(221,231,238,0.09)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {[25, 50, 75].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="100"
                    stroke="rgba(221,231,238,0.045)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={area} fill="url(#fitnessFill)" />
                <path
                  d={line}
                  fill="none"
                  stroke="url(#fitnessStroke)"
                  strokeWidth="1.7"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={markerX}
                  y1="0"
                  x2={markerX}
                  y2="100"
                  stroke="rgba(255,183,3,0.35)"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span className={styles.marker} style={{ left: `${markerX}%`, top: `${markerY}%` }} aria-hidden="true" />
            </div>
          </div>

          <div className={styles.xAxis} aria-hidden="true">
            <span>GEN 01</span>
            <span>09</span>
            <span>17</span>
            <span>25</span>
          </div>

          <div className={styles.scrub}>
            <label htmlFor="generation-scrub">Scrub generation</label>
            <output htmlFor="generation-scrub">
              {selected.gen} / 25
            </output>
            <input
              id="generation-scrub"
              type="range"
              min={1}
              max={GENERATION_DATA.length}
              step={1}
              value={selected.gen}
              style={{ "--progress": `${progress}%` } as React.CSSProperties}
              aria-valuetext={`Generation ${selected.gen}: fitness ${selected.fitness}, ${selected.desyncs} desyncs, ${selected.survival}% survival.`}
              onChange={(event) => setIndex(Number(event.target.value) - 1)}
            />
          </div>
          <figcaption className={styles.chartFoot}>
            Fitness = progress × energy − causal penalties. Values from a representative 25-generation review run.
          </figcaption>
        </figure>

        <div className={styles.sidePanels}>
          <div className={`${styles.causes} panel`}>
            <div className={styles.causesHead}>
              <p className="micro">Collapse causes</p>
              <span className={styles.causesCount}>n = 1,284</span>
            </div>
            <ul className={styles.causeList}>
              {DEATH_CAUSES.map((cause) => (
                <li key={cause.label}>
                  <div className={styles.causeTop}>
                    <span>
                      <i style={{ background: cause.color }} aria-hidden="true" />
                      {cause.label}
                    </span>
                    <span>{cause.value}%</span>
                  </div>
                  <div className={styles.causeTrack} aria-hidden="true">
                    <span style={{ width: `${cause.value}%`, background: cause.color }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className={styles.causesFoot}>Share of logged collapse events, gens 01–25.</p>
          </div>

          <div className={`${styles.note} panel`}>
            <p className="micro">Operator note // 07</p>
            <p className={styles.noteQuote}>
              The win condition is not survival. It is a lineage that no longer needs you.
            </p>
            <a href="#access" className={styles.noteLink}>
              Bring a lineage to wave 04 <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>

      <div className={`${styles.log} panel`}>
        <div className={styles.logHead}>
          <div>
            <p className="micro">Extinction log</p>
            <h3 className={styles.logTitle}>What killed the ancestors.</h3>
          </div>
          <span className={styles.logMeta}>first 5 collapses / 25 generations</span>
        </div>

        <div className={styles.logColumns} aria-hidden="true">
          <span>T+</span>
          <span>Layer</span>
          <span>Cause / chain</span>
          <span>Fitness</span>
          <span>Status</span>
        </div>

        <ol className={styles.logList}>
          {EXTINCTION_LOG.map((entry) => (
            <li
              key={`${entry.gen}-${entry.time}`}
              className={styles.logRow}
              aria-label={`Generation ${entry.gen} at ${entry.time}: ${entry.cause}. ${entry.detail} Fitness ${entry.fitness}. Status ${statusLabel[entry.status]}.`}
            >
              <span className={styles.logTime}>{entry.time}</span>
              <span className={styles.logGen}>GEN-0{entry.gen}</span>
              <span className={styles.logCause}>
                <strong>{entry.cause}</strong>
                <small>{entry.detail}</small>
              </span>
              <span className={styles.logFit}>{entry.fitness}</span>
              <span className={styles.logStatus}>
                <span className={`chip ${statusClass[entry.status]}`}>{statusLabel[entry.status]}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
