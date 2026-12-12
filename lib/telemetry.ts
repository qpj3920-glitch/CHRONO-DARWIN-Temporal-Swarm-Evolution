export type GenerationDatum = {
  gen: number;
  fitness: number;
  desyncs: number;
  survival: number;
};

const fitness = [
  148, 186, 172, 232, 274, 258, 322, 366, 340, 418, 472, 451, 538, 592, 566, 648, 702, 689, 761, 808, 792, 864, 906,
  878, 942,
];

const desyncs = [4, 3, 4, 3, 3, 2, 3, 2, 3, 2, 2, 2, 1, 2, 1, 2, 1, 2, 1, 1, 1, 1, 0, 1, 0];

export const GENERATION_DATA: GenerationDatum[] = fitness.map((value, index) => ({
  gen: index + 1,
  fitness: value,
  desyncs: desyncs[index],
  survival: Math.min(91, Math.round(55 + index * 1.5)),
}));

export const DEATH_CAUSES = [
  { label: "Causal desync", value: 38, color: "#ec4899" },
  { label: "Energy collapse", value: 24, color: "#ffb703" },
  { label: "Trait conflict", value: 21, color: "#a855f7" },
  { label: "Predation / sentinel", value: 17, color: "#6cf0c2" },
];

export type LogEntry = {
  time: string;
  gen: number;
  cause: string;
  detail: string;
  fitness: number;
  status: "rewound" | "desynced" | "archived";
};

export const EXTINCTION_LOG: LogEntry[] = [
  {
    time: "00:04.21",
    gen: 1,
    cause: "Plate shear",
    detail: "Hydro-strut folded under 150 N at gate 02. Frame survived; gait did not.",
    fitness: 212,
    status: "rewound",
  },
  {
    time: "00:07.88",
    gen: 2,
    cause: "Causal desync",
    detail: "Alpha clipped its gen-1 ghost at the switch point. Branch severed cleanly.",
    fitness: 344,
    status: "desynced",
  },
  {
    time: "00:11.02",
    gen: 3,
    cause: "Energy collapse",
    detail: "ATP hit 0.00 eleven metres before the beacon. No reserve gene spliced.",
    fitness: 471,
    status: "archived",
  },
  {
    time: "00:05.44",
    gen: 4,
    cause: "Trait conflict",
    detail: "Mag-anchor fought the vector thruster on the same servo. Chassis tore free.",
    fitness: 596,
    status: "rewound",
  },
  {
    time: "00:09.16",
    gen: 5,
    cause: "Sentinel track",
    detail: "Turret locked alpha through sector C. No decoy lineage in the final splice.",
    fitness: 689,
    status: "archived",
  },
];

