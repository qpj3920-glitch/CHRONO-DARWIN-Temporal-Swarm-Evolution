export type ViewMode = "bio" | "lidar" | "force";

export type Point = { x: number; y: number };

export type Agent = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: Point[];
  progress: number;
  energy: number;
  alive: boolean;
  hit: number;
  size: number;
  speed: number;
  phase: number;
  lateral: number;
  id: number;
};

export type Ghost = {
  gen: number;
  color: string;
  fitness: number;
  paths: Point[][];
  alphaPath: Point[];
};

export type LockResult = {
  gen: number;
  fitness: number;
  desyncs: number;
  complete: boolean;
  pathCount: number;
};

export const EPOCH_LENGTH = 12;
export const GENERATION_COUNT = 5;
export const RUNNERS = 64;

export const GEN_COLORS = ["#10b981", "#a855f7", "#ec4899", "#00f5d4", "#ffb703"];

const START = { x: 0.055, y: 0.5 };
const BEACON = { x: 0.9, y: 0.5 };

type Wall = { x: number; y: number; w: number; h: number; label?: string };

const WALLS: Wall[] = [
  { x: 0.285, y: 0.12, w: 0.042, h: 0.48, label: "PLATE 150N" },
  { x: 0.485, y: 0.4, w: 0.042, h: 0.5, label: "GATE-02" },
  { x: 0.675, y: 0.1, w: 0.036, h: 0.36, label: "SENTINEL" },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function insideWall(x: number, y: number) {
  return WALLS.some((w) => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
}

export class SwarmSim {
  agents: Agent[] = [];
  ghosts: Ghost[] = [];
  gen = 1;
  t = 0;
  loops = 0;
  desyncs = 0;
  bestFitness = 0;
  bestProgress = 0;
  complete = false;
  clock = 0;
  private violations = new Set<number>();

  constructor() {
    this.resetGeneration();
  }

  resetGeneration() {
    const random = mulberry32(9137 + this.gen * 101);

    this.agents = Array.from({ length: RUNNERS }, (_, id) => {
      const lane = random();
      const x = START.x + (random() - 0.5) * 0.055;
      const y = 0.24 + lane * 0.52 + (random() - 0.5) * 0.04;
      return {
        id,
        x,
        y,
        vx: 0.06 + random() * 0.05,
        vy: (random() - 0.5) * 0.02,
        trail: [{ x, y }],
        progress: 0,
        energy: 0.82 + random() * 0.18,
        alive: true,
        hit: 0,
        size: 2.1 + random() * 2.3,
        speed: 0.082 + this.gen * 0.006 + random() * 0.032,
        phase: random() * Math.PI * 2,
        lateral: random() * 2 - 1,
      };
    });
    this.t = 0;
    this.bestProgress = 0;
    this.violations.clear();
  }

  resetRun() {
    this.gen = 1;
    this.ghosts = [];
    this.loops = 0;
    this.bestFitness = 0;
    this.desyncs = 0;
    this.complete = false;
    this.resetGeneration();
  }

  rewind() {
    this.bestFitness = 0;
    this.desyncs = 0;
    this.resetGeneration();
  }

  update(dt: number) {
    if (this.complete) return;
    let remaining = Math.min(dt, 1.2);
    while (remaining > 0) {
      const step = Math.min(remaining, 1 / 30);
      this.step(step);
      remaining -= step;
    }
  }

  private step(dt: number) {
    this.t += dt;
    this.clock += dt;
    const bestId = this.alphaAgent()?.id;

    for (const agent of this.agents) {
      if (!agent.alive) continue;

      const dx = BEACON.x - agent.x;
      const dy = BEACON.y - agent.y;
      const distance = Math.hypot(dx, dy) || 1;
      const weave = Math.sin(this.t * 1.1 + agent.phase) * agent.lateral * 0.35;
      let ax = (dx / distance) * 1 + weave * 0.28;
      let ay = dy / distance;

      for (const wall of WALLS) {
        const centerX = wall.x + wall.w / 2;
        const centerY = wall.y + wall.h / 2;
        const nx = agent.x - centerX;
        const ny = agent.y - centerY;
        const radiusX = wall.w / 2 + 0.075;
        const radiusY = wall.h / 2 + 0.075;
        if (Math.abs(nx) < radiusX && Math.abs(ny) < radiusY) {
          const push = 1 - Math.max(Math.abs(nx) / radiusX, Math.abs(ny) / radiusY);
          const length = Math.hypot(nx, ny) || 1;
          ax += (nx / length) * push * 7.5;
          ay += (ny / length) * push * 7.5;
          if (insideWall(agent.x, agent.y) && !this.violations.has(agent.id)) {
            this.violations.add(agent.id);
            agent.energy = Math.max(0, agent.energy - 0.16);
            agent.hit = 1;
            if (agent.id === bestId) this.desyncs += 1;
          }
        } else if (!insideWall(agent.x, agent.y)) {
          this.violations.delete(agent.id);
        }
      }

      ay += Math.sin(this.t * 0.8 + agent.phase) * 0.09;

      const targetVx = ax * agent.speed;
      const targetVy = ay * agent.speed * 0.55;
      const blend = 1 - Math.exp(-dt * 3.1);
      agent.vx += (targetVx - agent.vx) * blend;
      agent.vy += (targetVy - agent.vy) * blend;

      const previousX = agent.x;
      agent.x = clamp(agent.x + agent.vx * dt, 0.012, 0.985);
      agent.y = clamp(agent.y + agent.vy * dt, 0.035, 0.965);

      if (insideWall(agent.x, agent.y)) {
        agent.x = previousX;
        agent.y += (agent.y < 0.5 ? -1 : 1) * 0.004;
        agent.energy = Math.max(0, agent.energy - 0.05);
      }

      agent.progress = clamp(
        (agent.x - START.x) / (BEACON.x - START.x) - Math.abs(agent.y - BEACON.y) * 0.22,
        0,
        1.15,
      );
      agent.energy = Math.max(0, agent.energy - dt * 0.0085);
      agent.hit = Math.max(0, agent.hit - dt * 1.4);

      if (agent.energy <= 0.015) {
        agent.alive = false;
      }

      if (agent.trail.length === 0 || Math.abs(agent.x - agent.trail[agent.trail.length - 1].x) > 0.006) {
        agent.trail.push({ x: agent.x, y: agent.y });
        if (agent.trail.length > 90) agent.trail.shift();
      }

      if (agent.progress > this.bestProgress) this.bestProgress = agent.progress;
    }

    this.bestFitness = this.fitness(this.bestProgress, this.desyncs);

    if (this.t >= EPOCH_LENGTH) {
      this.t = 0;
      this.loops += 1;
      const saved = this.bestProgress;
      this.resetGeneration();
      this.bestProgress = saved;
    }
  }

  alphaAgent(): Agent | undefined {
    return this.agents.reduce<Agent | undefined>((best, agent) => {
      if (!agent.alive) return best;
      if (!best || agent.progress > best.progress) return agent;
      return best;
    }, undefined);
  }

  fitness(progress = this.bestProgress, desyncs = this.desyncs) {
    return clamp(Math.round(progress * 760 + progress * progress * 220 - desyncs * 42), 0, 999);
  }

  lockTimeline(): LockResult {
    const ranked = [...this.agents].sort((a, b) => b.progress - a.progress);
    const top = ranked.filter((agent) => agent.trail.length > 6).slice(0, 7);
    const paths = top.map((agent) => this.resample(agent.trail));
    const alphaPath = paths[0] ?? [];

    const locked: Ghost = {
      gen: this.gen,
      color: GEN_COLORS[(this.gen - 1) % GEN_COLORS.length],
      fitness: this.fitness(),
      paths,
      alphaPath,
    };

    const isFinal = this.gen >= GENERATION_COUNT;
    this.ghosts = [...this.ghosts, locked];

    const result = {
      gen: this.gen,
      fitness: this.fitness(),
      desyncs: this.desyncs,
      complete: isFinal,
      pathCount: paths.length,
    };

    if (isFinal) {
      this.complete = true;
      return result;
    }

    this.gen += 1;
    this.desyncs = 0;
    this.bestFitness = 0;
    this.resetGeneration();
    return result;
  }

  private resample(trail: Point[]): Point[] {
    const step = Math.max(1, Math.ceil(trail.length / 130));
    const path = trail.filter((_, index) => index % step === 0);
    const last = trail[trail.length - 1];
    if (path[path.length - 1] !== last) path.push(last);
    return path;
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, view: ViewMode, animate = true) {
    if (animate) this.clock += 0.016;
    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#070c11");
    bg.addColorStop(1, "#05090c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const mapX = (x: number) => 12 + x * (width - 24);
    const mapY = (y: number) => 10 + y * (height - 20);

    ctx.save();

    if (view === "force") {
      this.drawForceField(ctx, width, height);
    } else {
      this.drawGrid(ctx, width, height, view);
    }

    for (const ghost of this.ghosts) {
      this.drawGhost(ctx, ghost, mapX, mapY, view);
    }

    this.drawWalls(ctx, mapX, mapY, view);
    this.drawBeacon(ctx, mapX, mapY, view);

    if (view === "lidar") this.drawLidar(ctx, mapX, mapY);

    this.drawAgents(ctx, mapX, mapY, view);

    if (view === "force") this.drawVectors(ctx, mapX, mapY);

    this.drawEdgeLabels(ctx, width, height);
    ctx.restore();
  }

  private drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number, view: ViewMode) {
    const gap = 32;
    ctx.lineWidth = 1;
    ctx.strokeStyle = view === "lidar" ? "rgba(154,234,255,0.055)" : "rgba(221,231,238,0.035)";
    ctx.beginPath();
    for (let x = 0; x <= width; x += gap) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += gap) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(221,231,238,0.055)";
    ctx.beginPath();
    for (let x = 0; x <= width; x += gap * 5) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += gap * 5) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    const sweep = ((this.clock * 0.035) % 1) * width;
    const glow = ctx.createLinearGradient(sweep - 80, 0, sweep + 2, 0);
    glow.addColorStop(0, "rgba(108,240,194,0)");
    glow.addColorStop(1, view === "lidar" ? "rgba(154,234,255,0.08)" : "rgba(108,240,194,0.045)");
    ctx.fillStyle = glow;
    ctx.fillRect(sweep - 80, 0, 82, height);
  }

  private drawForceField(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.strokeStyle = "rgba(154,234,255,0.035)";
    ctx.lineWidth = 1;
    const gap = 40;
    for (let y = gap; y < height; y += gap) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 6) {
        const wave = Math.sin(x * 0.02 + y * 0.015 + this.clock * 0.35) * 5;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }

  private drawWalls(
    ctx: CanvasRenderingContext2D,
    mapX: (x: number) => number,
    mapY: (y: number) => number,
    view: ViewMode,
  ) {
    for (const wall of WALLS) {
      const x = mapX(wall.x);
      const y = mapY(wall.y);
      const w = Math.max(3, mapX(wall.x + wall.w) - x);
      const h = mapY(wall.y + wall.h) - y;

      ctx.fillStyle = view === "lidar" ? "rgba(154,234,255,0.045)" : "rgba(154,234,255,0.035)";
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = view === "lidar" ? "rgba(154,234,255,0.5)" : "rgba(154,234,255,0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.strokeStyle = "rgba(154,234,255,0.09)";
      ctx.beginPath();
      for (let offset = -h; offset < w + h; offset += 8) {
        ctx.moveTo(x + offset, y + h);
        ctx.lineTo(x + offset + h, y);
      }
      ctx.stroke();
      ctx.restore();

      if (wall.label && w > 20) {
        ctx.save();
        ctx.translate(x + w / 2, y + 12);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = "rgba(154,234,255,0.5)";
        ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
        ctx.textAlign = "left";
        ctx.fillText(wall.label, 0, 0);
        ctx.restore();
      }
    }
  }

  private drawBeacon(
    ctx: CanvasRenderingContext2D,
    mapX: (x: number) => number,
    mapY: (y: number) => number,
    view: ViewMode,
  ) {
    const x = mapX(BEACON.x);
    const y = mapY(BEACON.y);
    const pulse = (this.clock * 0.55) % 1;

    ctx.save();
    ctx.strokeStyle = `rgba(108,240,194,${0.32 * (1 - pulse)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 8 + pulse * 34, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(108,240,194,0.5)";
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(108,240,194,0.14)";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6cf0c2";
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.5, -2.5, 5, 5);
    ctx.restore();

    ctx.fillStyle = view === "lidar" ? "rgba(154,234,255,0.75)" : "rgba(108,240,194,0.75)";
    ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
    ctx.textAlign = "left";
    ctx.fillText("BEACON 04", x - 8, y - 18);
    ctx.restore();
  }

  private drawGhost(
    ctx: CanvasRenderingContext2D,
    ghost: Ghost,
    mapX: (x: number) => number,
    mapY: (y: number) => number,
    view: ViewMode,
  ) {
    ctx.save();
    ctx.globalAlpha = view === "lidar" ? 0.22 : 0.42;
    ctx.strokeStyle = ghost.color;
    ctx.lineWidth = 1;

    for (const path of ghost.paths) {
      if (path.length < 2) continue;
      ctx.beginPath();
      for (let index = 0; index < path.length; index += 1) {
        const point = path[index];
        if (index === 0) ctx.moveTo(mapX(point.x), mapY(point.y));
        else ctx.lineTo(mapX(point.x), mapY(point.y));
      }
      ctx.stroke();
    }

    if (ghost.alphaPath.length > 2) {
      const start = ghost.alphaPath[0];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = ghost.color;
      ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`GEN-0${ghost.gen} // LOCKED`, mapX(start.x) + 6, mapY(start.y) - 8);

      const marker = ((this.clock * 0.22) % 1) * (ghost.alphaPath.length - 1);
      const index = Math.floor(marker);
      const next = ghost.alphaPath[Math.min(index + 1, ghost.alphaPath.length - 1)];
      const current = ghost.alphaPath[index];
      const mx = mapX(current.x + (next.x - current.x) * (marker - index));
      const my = mapY(current.y + (next.y - current.y) * (marker - index));
      ctx.beginPath();
      ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawLidar(ctx: CanvasRenderingContext2D, mapX: (x: number) => number, mapY: (y: number) => number) {
    const alpha = this.alphaAgent();
    ctx.save();
    ctx.lineWidth = 1;
    ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
    const sources = alpha ? [alpha] : [];

    for (const agent of sources) {
      const x = mapX(agent.x);
      const y = mapY(agent.y);
      for (let ray = 0; ray < 7; ray += 1) {
        const angle = (Math.PI * 2 * ray) / 7 + this.clock * 0.08;
        const length = 56 + (ray % 3) * 18;
        const ex = x + Math.cos(angle) * length;
        const ey = y + Math.sin(angle) * length;
        const hit = WALLS.some((wall) => {
          const wx = mapX(wall.x + wall.w / 2);
          const wy = mapY(wall.y + wall.h / 2);
          return Math.hypot(wx - ex, wy - ey) < 30;
        });
        ctx.strokeStyle = hit ? "rgba(255,183,3,0.5)" : "rgba(0,245,212,0.16)";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (hit) {
          ctx.fillStyle = "rgba(255,183,3,0.8)";
          ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
        }
      }
    }

    for (const agent of this.agents) {
      ctx.strokeStyle = "rgba(154,234,255,0.2)";
      ctx.beginPath();
      ctx.arc(mapX(agent.x), mapY(agent.y), 1.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAgents(
    ctx: CanvasRenderingContext2D,
    mapX: (x: number) => number,
    mapY: (y: number) => number,
    view: ViewMode,
  ) {
    const alpha = this.alphaAgent();

    for (const agent of this.agents) {
      if (!agent.alive && agent.trail.length < 4) continue;
      if (agent.trail.length > 1 && view !== "force") {
        ctx.save();
        ctx.strokeStyle = agent.id === alpha?.id ? "rgba(255,183,3,0.3)" : "rgba(0,245,212,0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        const trail = agent.trail.slice(-22);
        for (let index = 0; index < trail.length; index += 1) {
          const point = trail[index];
          if (index === 0) ctx.moveTo(mapX(point.x), mapY(point.y));
          else ctx.lineTo(mapX(point.x), mapY(point.y));
        }
        ctx.stroke();
        ctx.restore();
      }

      const x = mapX(agent.x);
      const y = mapY(agent.y);
      const isAlpha = agent.id === alpha?.id;
      const angle = Math.atan2(agent.vy, agent.vx);
      const size = isAlpha ? 5.4 : Math.max(1.8, agent.size * (view === "lidar" ? 0.8 : 1));

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      if (isAlpha) {
        ctx.shadowColor = "rgba(255,183,3,0.85)";
        ctx.shadowBlur = 12;
      } else if (view !== "lidar") {
        ctx.shadowColor = "rgba(0,245,212,0.5)";
        ctx.shadowBlur = 4;
      }

      ctx.beginPath();
      ctx.moveTo(size, 0);
      ctx.lineTo(-size * 0.65, size * 0.55);
      ctx.lineTo(-size * 0.35, 0);
      ctx.lineTo(-size * 0.65, -size * 0.55);
      ctx.closePath();

      if (isAlpha) {
        ctx.fillStyle = "#ffb703";
        ctx.fill();
        ctx.strokeStyle = "#ffe0a0";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (!agent.alive) {
        ctx.strokeStyle = "rgba(138,153,166,0.35)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      } else {
        ctx.fillStyle = view === "lidar" ? "rgba(154,234,255,0.18)" : "rgba(0,245,212,0.4)";
        ctx.fill();
        ctx.strokeStyle = view === "lidar" ? "rgba(154,234,255,0.65)" : "rgba(0,245,212,0.8)";
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      ctx.restore();

      if (agent.hit > 0.05) {
        ctx.strokeStyle = `rgba(255,122,112,${agent.hit * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, 6 + (1 - agent.hit) * 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  private drawVectors(
    ctx: CanvasRenderingContext2D,
    mapX: (x: number) => number,
    mapY: (y: number) => number,
  ) {
    const alpha = this.alphaAgent();
    const sources = this.agents.filter((agent, index) => agent.alive && (agent === alpha || index % 6 === 0));

    ctx.save();
    ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
    for (const agent of sources) {
      const x = mapX(agent.x);
      const y = mapY(agent.y);
      const forceX = x + agent.vx * 420;
      const forceY = y + agent.vy * 420;

      ctx.strokeStyle = "rgba(108,240,194,0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(forceX, forceY);
      ctx.stroke();

      const angle = Math.atan2(forceY - y, forceX - x);
      ctx.fillStyle = "rgba(108,240,194,0.8)";
      ctx.beginPath();
      ctx.moveTo(forceX, forceY);
      ctx.lineTo(forceX - Math.cos(angle - 0.45) * 4, forceY - Math.sin(angle - 0.45) * 4);
      ctx.lineTo(forceX - Math.cos(angle + 0.45) * 4, forceY - Math.sin(angle + 0.45) * 4);
      ctx.closePath();
      ctx.fill();
    }

    if (alpha) {
      const x = mapX(alpha.x);
      const y = mapY(alpha.y);
      const targetX = mapX(BEACON.x);
      const targetY = mapY(BEACON.y);
      ctx.strokeStyle = "rgba(154,234,255,0.35)";
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private drawEdgeLabels(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    ctx.font = "500 7px 'JetBrains Mono Variable', monospace";
    ctx.fillStyle = "rgba(138,153,166,0.55)";
    ctx.textAlign = "left";
    ctx.fillText("BASIN 04 // SECTOR C", 12, height - 10);
    ctx.textAlign = "right";
    ctx.fillText("CAUSAL FIELD ACTIVE", width - 12, height - 10);

    ctx.strokeStyle = "rgba(108,240,194,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(8, 18);
    ctx.moveTo(8, 8);
    ctx.lineTo(18, 8);
    ctx.moveTo(width - 8, 8);
    ctx.lineTo(width - 18, 8);
    ctx.moveTo(width - 8, 8);
    ctx.lineTo(width - 8, 18);
    ctx.stroke();
    ctx.restore();
  }
}
