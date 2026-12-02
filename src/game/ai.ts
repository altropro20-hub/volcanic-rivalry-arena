import { ULT_COST } from "./data";
import { NO_INPUT, type Controls, type Match } from "./sim";

export type Difficulty = "easy" | "normal" | "hard";

const LEVELS: Record<
  Difficulty,
  { block: number; aggression: number; think: [number, number]; special: number }
> = {
  easy: { block: 0.25, aggression: 0.45, think: [0.35, 0.7], special: 0.1 },
  normal: { block: 0.5, aggression: 0.65, think: [0.2, 0.45], special: 0.2 },
  hard: { block: 0.75, aggression: 0.85, think: [0.1, 0.25], special: 0.3 },
};

/** Simple CPU opponent: approach, attack, block, recover, occasional jumps. */
export class CpuBrain {
  private hold = 0;
  private plan: Controls = { ...NO_INPUT };
  private pressPending = false;
  private defending = 0;
  private sawThreat = false;
  constructor(public level: Difficulty) {}

  think(m: Match, i: 0 | 1, dt: number): Controls {
    if (m.phase !== "fight") return NO_INPUT;
    const cfg = LEVELS[this.level];
    const f = m.fighters[i],
      o = m.fighters[i === 0 ? 1 : 0];
    const dist = Math.abs(o.x - f.x);
    const toR = o.x > f.x;
    this.hold -= dt;
    this.defending -= dt;

    const projThreat = m.projectiles.some(
      (p) =>
        p.owner !== i &&
        Math.abs(p.x - f.x) < 280 &&
        (p.vx === 0 || Math.sign(f.x - p.x) === Math.sign(p.vx)),
    );
    const meleeThreat = o.state === "attack" && dist < 210 && o.atkKind !== "special";
    const threat = projThreat || meleeThreat;
    if (threat && !this.sawThreat) {
      const r = Math.random();
      if (r < cfg.block) {
        this.defending = 0.4;
        this.plan = { ...NO_INPUT, block: !(projThreat && Math.random() < 0.35), up: false };
        if (!this.plan.block) this.plan.up = true;
        this.pressPending = false;
        this.hold = 0.4;
      }
    }
    this.sawThreat = threat;

    if (
      this.hold <= 0 &&
      this.defending <= 0 &&
      (f.state === "idle" || f.state === "walk" || f.state === "crouch" || f.state === "block")
    ) {
      const c: Controls = { ...NO_INPUT };
      const fwd = toR ? "right" : "left";
      const back = toR ? "left" : "right";
      const r = Math.random();
      if (f.meter >= ULT_COST && r < 0.6 && dist < 450) c.ultimate = true;
      else if (dist > 260) {
        if (r < cfg.special) c.special = true;
        else if (r < cfg.special + cfg.aggression) c[fwd] = true;
        else if (r < 0.92) c[fwd] = Math.random() < 0.5;
        else {
          c.up = true;
          c[fwd] = true;
        }
      } else if (dist > 140) {
        const ranged = Boolean(f.def.attacks.heavy.projectile || f.def.attacks.light.projectile);
        if (ranged && r < 0.26) c.heavy = true;
        else if (r < 0.7) c[fwd] = true;
        else if (r < 0.82) {
          c.up = true;
          c[fwd] = true;
        } else if (r < 0.9) c.special = true;
        else c.block = true;
      } else {
        if (r < 0.42 * cfg.aggression + 0.15) c.light = true;
        else if (r < 0.7) c.heavy = true;
        else if (r < 0.82) c[back] = true;
        else if (r < 0.88) c.up = true;
        else c.block = true;
      }
      this.plan = c;
      this.pressPending = true;
      const [lo, hi] = cfg.think;
      this.hold = lo + Math.random() * (hi - lo);
    }

    const out: Controls = { ...this.plan };
    if (!this.pressPending) {
      out.light = out.heavy = out.special = out.ultimate = false;
    }
    this.pressPending = false;
    if (out.up && f.y <= 0 && f.state !== "jump") this.plan.up = false;
    return out;
  }
}
