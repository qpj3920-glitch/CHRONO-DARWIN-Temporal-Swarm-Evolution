export type GeneClassId = "core" | "motion" | "sensor" | "meta" | "temporal" | "behavior";

export type Gene = {
  id: string;
  code: string;
  prefix: string;
  name: string;
  geneClass: GeneClassId;
  mass: number;
  power: number;
  neural: number;
  effect: string;
};

export const GENE_CLASSES: {
  id: GeneClassId;
  label: string;
  color: string;
  note: string;
}[] = [
  { id: "core", label: "Core", color: "#9aeaff", note: "Chassis, load, fracture limits" },
  { id: "motion", label: "Locomotion", color: "#6cf0c2", note: "Gait, thrust, gait recovery" },
  { id: "sensor", label: "Sensory", color: "#00f5d4", note: "Lidar, chrono marking, sonar" },
  { id: "meta", label: "Metabolic", color: "#ffb703", note: "ATP burn, reserves, filtration" },
  { id: "temporal", label: "Temporal", color: "#a855f7", note: "Rewinds, branches, paradox sinks" },
  { id: "behavior", label: "Behavior", color: "#ec4899", note: "Swarm cohesion, decoys, nesting" },
];

const ROOTS: Record<GeneClassId, string[]> = {
  core: [
    "Nexus",
    "Myelin",
    "Calcify",
    "Marrow",
    "Suture",
    "Lattice",
    "Helix",
    "Matrix",
    "Fascia",
    "Enamel",
    "Silica",
    "Basalt",
    "Nodule",
    "Cortex",
    "Keratin",
    "Cartilage",
    "Spine",
    "Shell",
    "Pulp",
    "Stroma",
    "Ganglion",
    "Vertebra",
    "Ossuary",
    "Axiom",
  ],
  motion: [
    "Hydro",
    "Vector",
    "Piston",
    "Tendril",
    "Gale",
    "Rotor",
    "Spring",
    "Talon",
    "Fin",
    "Cilia",
    "Paddle",
    "Pulse",
    "Rail",
    "Scaffold",
    "Ankle",
    "Servo",
    "Gyre",
    "Drift",
    "Stride",
    "Hook",
    "Climb",
    "Sweep",
    "Torque",
    "Glide",
  ],
  sensor: [
    "Lidar",
    "Sonar",
    "Optic",
    "Chrono",
    "Taste",
    "Thermo",
    "Magnet",
    "Echo",
    "Pupil",
    "Whisker",
    "Antenna",
    "Spectra",
    "Vibrissa",
    "Reflect",
    "Beacon",
    "Scope",
    "Field",
    "Signal",
    "Probe",
    "Aura",
    "Compass",
    "Glimmer",
  ],
  meta: [
    "Glyco",
    "ATP",
    "Lipid",
    "Mito",
    "Enzyme",
    "Starch",
    "Urea",
    "Bile",
    "Osmosis",
    "Hybernate",
    "Spore",
    "Moss",
    "Yeast",
    "Protein",
    "Sugar",
    "Saline",
    "Venom",
    "Nectar",
    "Fat",
    "Kidney",
  ],
  temporal: [
    "Rift",
    "Causal",
    "Paradox",
    "Recurse",
    "Rewind",
    "Anchor",
    "Fork",
    "Clock",
    "Oracle",
    "Memory",
    "Entropy",
    "Stasis",
    "Loop",
    "Ghost",
    "Horizon",
    "Tide",
    "Thread",
    "Cascade",
    "Mirror",
    "Afterimage",
  ],
  behavior: [
    "Swarm",
    "Guard",
    "Decoy",
    "Hunt",
    "Mimic",
    "Herd",
    "Scout",
    "Nest",
    "Ritual",
    "Sacrifice",
    "Court",
    "Pack",
    "Sentinel",
    "Feed",
    "Flee",
    "Burrow",
    "Brood",
    "Call",
  ],
};

const PREFIX: Record<GeneClassId, string> = {
  core: "NX",
  motion: "LM",
  sensor: "SN",
  meta: "MB",
  temporal: "TM",
  behavior: "BH",
};

const EFFECTS: Record<GeneClassId, ((seed: number) => string)[]> = {
  core: [
    (s) => `Denser calcium lattice. Carries ${8 + (s % 5) * 3} kg more before the chassis fractures.`,
    () => "Sutures the spine to the gate hinge. Removes one collision stun per loop.",
    (s) => `Grows a second rib arch. Heavy, but survives the first plate impact at ${120 + (s % 4) * 10} N.`,
    () => "Enamel coat resists acid pools. One fewer energy drain in sector 3.",
  ],
  motion: [
    (s) => `Twin hydro-struts add a second gait. +${(0.2 + (s % 4) * 0.1).toFixed(1)} m/s across wet plates.`,
    (s) => `Vector nozzles burn harder for 0.8s. +${(0.3 + (s % 3) * 0.1).toFixed(1)} m/s burst, +${2 + (s % 3)} kW.`,
    () => "Spring ankle stores plate recoil. Every gate crossing is faster than the last.",
    () => "Cilia sweep the runner toward the beacon. Tighter tracking through narrow gates.",
  ],
  sensor: [
    (s) => `Wide-beam lidar paints causal ghosts. Reveals gen-1 paths for ${(1.2 + (s % 3) * 0.4).toFixed(1)}s.`,
    () => "Chrono beacon marks the locked loop. Adds one branch preview at the splice table.",
    () => "Thermal pits map hot floor before contact. Avoids one collapse per epoch.",
    () => "Passive sonar hears sentinel servo drift. Warning ring arrives 0.4s earlier.",
  ],
  meta: [
    (s) => `Slows ATP burn while stationary. −${6 + (s % 5) * 2}% idle drain.`,
    (s) => `Lipid reserve extends the epoch window by ${(0.4 + (s % 3) * 0.2).toFixed(1)}s.`,
    () => "Enzyme bloom breaks down plate debris. +1 energy on contact.",
    () => "Kidney shunt filters paradox salt. One fewer temporal collapse per run.",
  ],
  temporal: [
    () => "Rift anchor pins the first 2.0s of a loop against drift. Ghosts stay aligned.",
    () => "Forked clock grants one extra rewind per genesis. Splice cost unchanged.",
    () => "Paradox sink absorbs the −500 penalty once per run.",
    () => "Ghost memory replays alpha's last 4s as a decoy. Sentinels track the copy.",
  ],
  behavior: [
    (s) => `Swarms cluster tighter around the alpha. +${8 + (s % 4) * 3}% cohesion under fire.`,
    () => "Decoy protocol splits pursuit between two runners. The alpha gets a second exit.",
    () => "Burrow instinct hides half the swarm during sentinel sweeps.",
    () => "Nest ritual returns runners to spawn with 12% energy intact.",
  ],
};

function seeded(index: number) {
  let a = (index + 1) * 2654435761;
  a = a >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

function buildGenes(): Gene[] {
  const genes: Gene[] = [];
  let globalIndex = 0;

  for (const geneClass of GENE_CLASSES) {
    ROOTS[geneClass.id].forEach((root, index) => {
      const rand = seeded(globalIndex);
      const massRange: Record<GeneClassId, [number, number]> = {
        core: [6, 15],
        motion: [4, 11],
        sensor: [1, 5],
        meta: [2, 7],
        temporal: [0, 4],
        behavior: [1, 5],
      };
      const powerRange: Record<GeneClassId, [number, number]> = {
        core: [0, 3],
        motion: [3, 10],
        sensor: [2, 7],
        meta: [0, 5],
        temporal: [3, 9],
        behavior: [1, 5],
      };
      const neuralRange: Record<GeneClassId, [number, number]> = {
        core: [0, 2],
        motion: [0, 2],
        sensor: [1, 4],
        meta: [0, 2],
        temporal: [2, 5],
        behavior: [1, 4],
      };
      const [massMin, massMax] = massRange[geneClass.id];
      const [powerMin, powerMax] = powerRange[geneClass.id];
      const [neuralMin, neuralMax] = neuralRange[geneClass.id];
      const effectPool = EFFECTS[geneClass.id];
      const number = String(index + 1).padStart(2, "0");

      genes.push({
        id: `${geneClass.id}-${number}`,
        code: `${PREFIX[geneClass.id]}-${number}`,
        prefix: PREFIX[geneClass.id],
        name: root,
        geneClass: geneClass.id,
        mass: Math.round(massMin + rand() * (massMax - massMin)),
        power: Math.round(powerMin + rand() * (powerMax - powerMin)),
        neural: Math.round(neuralMin + rand() * (neuralMax - neuralMin)),
        effect: effectPool[globalIndex % effectPool.length](globalIndex),
      });
      globalIndex += 1;
    });
  }

  return genes;
}

export const GENES = buildGenes();

export const BUDGETS = { mass: 120, power: 90, neural: 40 };

export const DEFAULT_SPLICE = [
  "core-02",
  "core-06",
  "motion-01",
  "motion-02",
  "sensor-01",
  "meta-02",
  "temporal-01",
  "behavior-01",
];

export function classColor(geneClass: GeneClassId) {
  return GENE_CLASSES.find((entry) => entry.id === geneClass)?.color ?? "#8a99a6";
}

export function classLabel(geneClass: GeneClassId) {
  return GENE_CLASSES.find((entry) => entry.id === geneClass)?.label ?? geneClass;
}
