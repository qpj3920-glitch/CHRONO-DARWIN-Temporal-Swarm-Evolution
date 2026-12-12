"use client";

import { useEffect, useRef, useState } from "react";
import { EPOCH_LENGTH, GENERATION_COUNT, GEN_COLORS, SwarmSim, type ViewMode } from "@/lib/sim";
import { LockIcon, PauseIcon, PlayIcon, RewindIcon } from "./Icons";
import styles from "./LiveRun.module.css";

type Hud = {
  gen: number;
  time: number;
  fitness: number;
  desyncs: number;
  loops: number;
  complete: boolean;
  alive: number;
};

type HistoryEntry = { gen: number; fitness: number; desyncs: number; color: string };

const VIEWS: { id: ViewMode; label: string; hint: string }[] = [
  { id: "bio", label: "Bio", hint: "Organism trails and causal ghosts" },
  { id: "lidar", label: "Lidar", hint: "Alpha sensor sweep and impact marks" },
  { id: "force", label: "Force", hint: "Steering vectors and beacon pull" },
];

const SPEEDS = [1, 4, 16];

const initialHud: Hud = {
  gen: 1,
  time: 0,
  fitness: 0,
  desyncs: 0,
  loops: 0,
  complete: false,
  alive: 64,
};

function pad(value: number, length = 2) {
  return String(Math.round(value)).padStart(length, "0");
}

export default function LiveRun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<SwarmSim | null>(null);
  const playingRef = useRef(false);
  const speedRef = useRef(4);
  const viewRef = useRef<ViewMode>("bio");
  const motionAllowedRef = useRef(true);

  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [view, setView] = useState<ViewMode>("bio");
  const [hud, setHud] = useState<Hud>(initialHud);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<number | null>(null);
  const [message, setMessage] = useState("Delivery loop armed. 64 runners seeded from the gen-1 genotype.");

  playingRef.current = playing;
  speedRef.current = speed;
  viewRef.current = view;

  useEffect(() => {
    if (!simRef.current) simRef.current = new SwarmSim();
    setReady(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionAllowedRef.current = !media.matches;
    if (!media.matches) setPlaying(true);
    else setMessage("Reduced motion enabled. The loop is paused — press play when you want to watch it run.");

    const onChange = (event: MediaQueryListEvent) => {
      motionAllowedRef.current = !event.matches;
    };
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      simRef.current = null;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let lastHud = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    const visibility = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) last = performance.now();
      },
      { threshold: 0.02 },
    );
    visibility.observe(stage);

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.06);
      last = now;
      const sim = simRef.current;

      if (sim && visible && !document.hidden) {
        if (playingRef.current) {
          sim.update(delta * speedRef.current);
        }

        if (canvas.width > 1) {
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
          sim.draw(context, width, height, viewRef.current, motionAllowedRef.current);
        }

        if (now - lastHud > 150) {
          lastHud = now;
          const alpha = sim.alphaAgent();
          setHud({
            gen: sim.gen,
            time: sim.t,
            fitness: sim.complete ? sim.bestFitness : alpha ? sim.fitness(alpha.progress, sim.desyncs) : 0,
            desyncs: sim.desyncs,
            loops: sim.loops,
            complete: sim.complete,
            alive: sim.agents.filter((agent) => agent.alive).length,
          });
        }
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
    };
  }, []);

  const togglePlaying = () => {
    if (hud.complete) return;
    setPlaying((current) => !current);
  };

  const rewindLoop = () => {
    const sim = simRef.current;
    if (!sim || sim.complete) return;
    sim.rewind();
    setPlaying(true);
    setHud((current) => ({ ...current, time: 0, fitness: 0, desyncs: 0 }));
    setMessage("Loop rewound to t+00.00. Locked layers preserved; mutations held.");
  };

  const lockTimeline = () => {
    const sim = simRef.current;
    if (!sim || sim.complete) return;
    const result = sim.lockTimeline();
    const color = GEN_COLORS[(result.gen - 1) % GEN_COLORS.length];
    setHistory((current) => [...current, { gen: result.gen, fitness: result.fitness, desyncs: result.desyncs, color }]);
    setSelectedLayer(result.gen - 1);
    setHud((current) => ({
      ...current,
      gen: sim.gen,
      time: 0,
      fitness: sim.complete ? result.fitness : 0,
      desyncs: sim.desyncs,
      loops: sim.loops,
      complete: sim.complete,
    }));

    if (result.complete) {
      setPlaying(false);
      setMessage(
        `Layer 05 locked. Five-generation lineage archived at ${result.fitness} fitness. The species now persists in the causal field.`,
      );
    } else {
      setMessage(
        `Layer 0${result.gen} locked at ${result.fitness} fitness with ${result.desyncs} causal desync${
          result.desyncs === 1 ? "" : "s"
        }. Gen-0${sim.gen} swarm released into the same arena.`,
      );
    }
  };

  const resetRun = () => {
    const sim = simRef.current;
    if (!sim) return;
    sim.resetRun();
    setHistory([]);
    setSelectedLayer(null);
    setHud(initialHud);
    setPlaying(true);
    setMessage("New genesis. Genotype reset, all five layers clear, ghost archive purged.");
  };

  const showLayer = (entry: HistoryEntry, index: number) => {
    setSelectedLayer(index);
    setMessage(
      `Layer 0${entry.gen} archive: fitness ${entry.fitness}, ${entry.desyncs} causal desync${
        entry.desyncs === 1 ? "" : "s"
      }. Ghost paths are rendered in the causal field.`,
    );
  };

  return (
    <section className={`${styles.console} panel`} aria-label="Live delivery loop console">
      <div className={styles.head}>
        <div className={styles.headMain}>
          <span className={styles.liveLabel}>
            <span className="live-dot" />
            Live run
          </span>
          <span className={styles.slash} aria-hidden="true">
            //
          </span>
          <span className={styles.epoch}>
            EPOCH {hud.time.toFixed(2)}<span>/{EPOCH_LENGTH.toFixed(2)}s</span>
          </span>
          <span className={`chip ${hud.complete ? "chip--warn" : playing ? "chip--live" : ""}`}>
            {hud.complete ? "Lineage archived" : playing ? "Loop active" : "Loop paused"}
          </span>
        </div>

        <div className={styles.views} role="group" aria-label="Simulation view">
          {VIEWS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={styles.viewButton}
              aria-pressed={view === entry.id}
              title={entry.hint}
              onClick={() => setView(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stage} ref={stageRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Live swarm simulation. Generation ${hud.gen}, ${hud.alive} runners active, ${history.length} of ${GENERATION_COUNT} layers locked, view mode ${view}.`}
        />
        <div className={styles.stageTop} aria-hidden="true">
          <span>
            GEN-0{hud.gen} <i>/</i> {history.length === 0 ? "UNLOCKED BASIN" : `${history.length}/5 EDITS LOCKED`}
          </span>
          <span>{view.toUpperCase()} FIELD</span>
        </div>
        <div className={styles.stageBottom} aria-hidden="true">
          <span>
            t {hud.time.toFixed(2)} <i>/</i> {EPOCH_LENGTH.toFixed(2)}
          </span>
          <span className={styles.alpha}>
            <i />
            α {pad(hud.fitness, 3)}
          </span>
        </div>
      </div>

      <div className={styles.transport}>
        <div className={styles.transportGroup}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={togglePlaying}
            aria-label={playing ? "Pause simulation" : "Play simulation"}
            aria-pressed={playing}
            disabled={!ready || hud.complete}
          >
            {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
            <span className={styles.iconLabel}>{playing ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={rewindLoop}
            aria-label="Rewind current loop to the start"
            title="Rewind loop"
            disabled={!ready || hud.complete}
          >
            <RewindIcon size={14} />
          </button>
          <div className={styles.speed} role="group" aria-label="Simulation speed">
            <span className={styles.speedLabel} aria-hidden="true">
              Speed
            </span>
            {SPEEDS.map((value) => (
              <button
                key={value}
                type="button"
                className={styles.speedButton}
                aria-pressed={speed === value}
                aria-label={`Simulation speed ${value} times`}
                onClick={() => setSpeed(value)}
              >
                {value}×
              </button>
            ))}
          </div>
        </div>

        {hud.complete ? (
          <button type="button" className="btn btn--primary btn--sm" onClick={resetRun}>
            <RewindIcon size={13} />
            New genesis
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--sm" onClick={lockTimeline} disabled={!ready}>
            <LockIcon size={13} />
            Lock timeline
          </button>
        )}
      </div>

      <div className={styles.layersWrap}>
        <div className={styles.layersHead}>
          <span>Timeline // 05 layers</span>
          <span>{history.length}/5 locked</span>
        </div>
        <div className={styles.layers} role="group" aria-label="Loop timeline layers">
          {Array.from({ length: GENERATION_COUNT }, (_, index) => {
            const entry = history[index];
            const isCurrent = !entry && index === hud.gen - 1 && !hud.complete;
            const state = entry ? "locked" : isCurrent ? "active" : "empty";
            return (
              <button
                key={index}
                type="button"
                className={styles.layer}
                data-state={state}
                data-selected={selectedLayer === index || undefined}
                style={{ "--layer-color": GEN_COLORS[index] } as React.CSSProperties}
                disabled={!entry}
                aria-pressed={entry ? selectedLayer === index : undefined}
                aria-label={
                  entry
                    ? `Generation ${index + 1} locked, fitness ${entry.fitness}, ${entry.desyncs} desyncs. Show archive entry.`
                    : `Generation ${index + 1} ${isCurrent ? "running" : "not locked"}`
                }
                onClick={() => entry && showLayer(entry, index)}
              >
                <span className={styles.layerBar} aria-hidden="true">
                  {isCurrent && (
                    <span
                      className={styles.layerProgress}
                      style={{ width: `${Math.min(100, (hud.time / EPOCH_LENGTH) * 100)}%` }}
                    />
                  )}
                </span>
                <span className={styles.layerTop}>
                  <span>GEN-0{index + 1}</span>
                  <span className={styles.layerState}>{entry ? "LOCKED" : isCurrent ? "ACTIVE" : "OPEN"}</span>
                </span>
                <span className={styles.layerFit}>{entry ? `${entry.fitness} fit` : isCurrent ? "evolving" : "—"}</span>
              </button>
            );
          })}
        </div>
      </div>

      <dl className={styles.stats}>
        <div>
          <dt>Alpha fitness</dt>
          <dd>{pad(hud.fitness, 3)}</dd>
        </div>
        <div>
          <dt>Causal desyncs</dt>
          <dd className={hud.desyncs > 0 ? styles.warnValue : undefined}>{pad(hud.desyncs)}</dd>
        </div>
        <div>
          <dt>Loop count</dt>
          <dd>{pad(hud.loops)}</dd>
        </div>
        <div>
          <dt>Runners alive</dt>
          <dd>
            {hud.alive}
            <span>/64</span>
          </dd>
        </div>
      </dl>

      <p className={styles.status} role="status" aria-live="polite">
        <span aria-hidden="true">›</span> {message}
      </p>
    </section>
  );
}
