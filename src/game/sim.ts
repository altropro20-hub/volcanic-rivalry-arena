// Pure combat simulation. No React, no DOM. Rendering only reads Match.
import {
  FIGHTERS,
  homeAdvantage,
  ULT_COST,
  type AttackDef,
  type AttackKind,
  type BiomeId,
  type FighterDef,
  type FighterId,
  type ProjectileDef,
} from "./data";

export const WORLD_W = 1000;
export const WALL = 50;
export const GRAVITY = 2800;
export const ROUND_TIME = 99;
export const ROUNDS_TO_WIN = 2;

export interface Controls {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  block: boolean; // held
  light: boolean;
  heavy: boolean;
  special: boolean;
  ultimate: boolean; // pressed this frame
}
export const NO_INPUT: Controls = {
  left: false,
  right: false,
  up: false,
  down: false,
  block: false,
  light: false,
  heavy: false,
  special: false,
  ultimate: false,
};

export type FState =
  "idle" | "walk" | "jump" | "crouch" | "block" | "attack" | "hitstun" | "blockstun" | "ko" | "win";

export interface Fighter {
  def: FighterDef;
  side: 0 | 1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  hpTrail: number;
  meter: number;
  state: FState;
  t: number;
  atk: AttackDef | null;
  atkKind: AttackKind | null;
  atkT: number;
  hit: boolean;
  spawned: boolean;
  stun: number;
  flash: number;
}

export interface Projectile {
  owner: 0 | 1;
  def: ProjectileDef;
  atk: AttackDef;
  atkKind: AttackKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damageScale: number;
  age: number;
  dead: boolean;
  spent?: boolean;
}

export interface Effect {
  kind: "spark" | "block" | "ring" | "dust";
  x: number;
  y: number;
  t: number;
  life: number;
  color: string;
  size: number;
}

export type Phase = "intro" | "fight" | "ko" | "matchEnd";
export type SoundEvent =
  | "hitLight"
  | "hitHeavy"
  | "block"
  | "whoosh"
  | "special"
  | "ultimate"
  | "ko"
  | "round"
  | "fight"
  | "jump"
  | "win";

export interface Match {
  biome: BiomeId;
  fighters: [Fighter, Fighter];
  projectiles: Projectile[];
  effects: Effect[];
  round: number;
  wins: [number, number];
  timer: number;
  phase: Phase;
  phaseT: number;
  hitstop: number;
  shake: number;
  slowmo: number;
  flash: number;
  flashColor: string;
  superText: string;
  superT: number;
  banner: string;
  matchWinner: 0 | 1 | -1 | null;
  events: SoundEvent[];
  time: number;
}

function makeFighter(id: FighterId, side: 0 | 1): Fighter {
  const def = FIGHTERS[id];
  return {
    def,
    side,
    x: side === 0 ? 330 : 670,
    y: 0,
    vx: 0,
    vy: 0,
    facing: side === 0 ? 1 : -1,
    hp: def.maxHp,
    hpTrail: def.maxHp,
    meter: 0,
    state: "idle",
    t: 0,
    atk: null,
    atkKind: null,
    atkT: 0,
    hit: false,
    spawned: false,
    stun: 0,
    flash: 0,
  };
}

export function createMatch(p1: FighterId, p2: FighterId, biome: BiomeId = "volcanic"): Match {
  return {
    biome,
    fighters: [makeFighter(p1, 0), makeFighter(p2, 1)],
    projectiles: [],
    effects: [],
    round: 1,
    wins: [0, 0],
    timer: ROUND_TIME,
    phase: "intro",
    phaseT: 0,
    hitstop: 0,
    shake: 0,
    slowmo: 1,
    flash: 0,
    flashColor: "#fff",
    superText: "",
    superT: 0,
    banner: "",
    matchWinner: null,
    events: ["round"],
    time: 0,
  };
}

function resetRound(m: Match) {
  const [a, b] = m.fighters;
  const keep: [number, number] = [a.meter, b.meter];
  m.fighters = [makeFighter(a.def.id, 0), makeFighter(b.def.id, 1)];
  m.fighters[0].meter = keep[0];
  m.fighters[1].meter = keep[1];
  m.projectiles = [];
  m.timer = ROUND_TIME;
  m.phase = "intro";
  m.phaseT = 0;
  m.slowmo = 1;
  m.events.push("round");
}

export function hurtbox(f: Fighter) {
  const h = f.state === "crouch" ? 95 : f.y > 0 ? 130 : 150;
  return { x0: f.x - 30, x1: f.x + 30, y0: f.y + (f.y > 0 ? 10 : 0), y1: f.y + h };
}

function overlap(
  a: { x0: number; x1: number; y0: number; y1: number },
  b: { x0: number; x1: number; y0: number; y1: number },
) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

function attackBox(f: Fighter, box: { x: number; y: number; w: number; h: number }) {
  const x0 = f.facing === 1 ? f.x + box.x : f.x - box.x - box.w;
  return { x0, x1: x0 + box.w, y0: f.y + box.y, y1: f.y + box.y + box.h };
}

function fx(
  m: Match,
  kind: Effect["kind"],
  x: number,
  y: number,
  color: string,
  size = 1,
  life = 0.3,
) {
  m.effects.push({ kind, x, y, t: 0, life, color, size });
}

/** Returns true if the attack connected (hit or block). */
export function applyHit(
  m: Match,
  att: Fighter,
  def: Fighter,
  a: AttackDef,
  srcX: number,
  hy: number,
  projectileHit: { damageScale?: number; isAbility?: boolean } = {},
): boolean {
  if (def.state === "ko") return false;
  const damageScale = projectileHit.damageScale ?? 1;
  const attackBonus = homeAdvantage(att.def.id, m.biome);
  const defenseBonus = homeAdvantage(def.def.id, m.biome);
  const gainMeter = (f: Fighter, amount: number, multiplier: number) => {
    f.meter = Math.min(ULT_COST, f.meter + amount * multiplier);
  };
  const dir = def.x >= srcX ? 1 : -1;
  const guarding = (def.state === "block" || def.state === "blockstun") && def.facing === -dir;
  if (guarding) {
    def.hp = Math.max(1, def.hp - a.chip * damageScale);
    def.state = "blockstun";
    def.t = 0;
    def.stun = a.blockstun;
    def.vx = dir * a.knockback * 0.45 * def.def.knockbackTaken;
    gainMeter(att, a.meterGain * 0.5 * damageScale, attackBonus?.meterMultiplier ?? 1);
    gainMeter(def, a.meterGain * 0.4 * damageScale, defenseBonus?.meterMultiplier ?? 1);
    fx(m, "block", def.x - dir * 28, hy, "#bfe6ff", 1);
    m.hitstop = 0.04;
    m.events.push("block");
    return true;
  }
  const ability =
    projectileHit.isAbility === true ||
    a === att.def.attacks.special ||
    a === att.def.attacks.ultimate;
  const damageMultiplier = ability ? (attackBonus?.abilityDamageMultiplier ?? 1) : 1;
  def.hp = Math.max(0, def.hp - a.damage * damageMultiplier * damageScale);
  def.state = "hitstun";
  def.t = 0;
  def.stun = a.hitstun;
  def.vx = dir * a.knockback * def.def.knockbackTaken;
  if (a.launch || def.y > 0) def.vy = a.launch ?? 380;
  def.flash = 1;
  def.atk = null;
  gainMeter(att, a.meterGain * damageScale, attackBonus?.meterMultiplier ?? 1);
  gainMeter(def, a.meterGain * 0.6 * damageScale, defenseBonus?.meterMultiplier ?? 1);
  const heavy = a.damage >= 9;
  fx(m, "spark", def.x - dir * 20, hy, att.def.colors.glow, heavy ? 1.6 : 1);
  m.hitstop = heavy ? 0.1 : 0.05;
  m.shake = heavy ? 10 : 4;
  m.events.push(heavy ? "hitHeavy" : "hitLight");
  if (def.hp <= 0) {
    def.state = "ko";
    def.t = 0;
    def.vy = 650;
    def.vx = dir * 520;
    m.hitstop = 0.25;
    m.shake = 18;
  }
  return true;
}

function startAttack(m: Match, f: Fighter, kind: AttackKind) {
  const a = f.def.attacks[kind];
  if (kind === "ultimate") {
    if (f.meter < ULT_COST) return false;
    f.meter = 0;
    m.flash = 1;
    m.flashColor = f.def.colors.glow;
    m.superText = a.name;
    m.superT = 1.1;
    m.hitstop = 0.35;
    m.events.push("ultimate");
  } else m.events.push(kind === "special" ? "special" : "whoosh");
  f.state = "attack";
  f.t = 0;
  f.atk = a;
  f.atkKind = kind;
  f.atkT = 0;
  f.hit = false;
  f.spawned = false;
  return true;
}

function updateFighter(m: Match, i: 0 | 1, c: Controls, dt: number) {
  const f = m.fighters[i];
  const o = m.fighters[i === 0 ? 1 : 0];
  f.t += dt;
  f.flash = Math.max(0, f.flash - dt * 6);
  if (f.hpTrail > f.hp) f.hpTrail = Math.max(f.hp, f.hpTrail - 40 * dt);
  const grounded = f.y <= 0 && f.vy <= 0;
  const friction = (k: number) => {
    if (grounded) f.vx *= Math.exp(-k * dt);
  };

  if (f.state === "ko" || f.state === "win") {
    friction(5);
  } else if (f.state === "hitstun" || f.state === "blockstun") {
    f.stun -= dt;
    friction(8);
    if (f.stun <= 0 && grounded) {
      f.state = "idle";
      f.t = 0;
    }
  } else if (f.state === "attack" && f.atk) {
    const a = f.atk;
    f.atkT += dt;
    const s = a.startup,
      ae = s + a.active,
      total = ae + a.recovery;
    if (
      a.dash &&
      f.atkT < ae &&
      (a.dashFromStart || f.atkKind === "ultimate" ? f.atkT >= s : true)
    ) {
      f.vx = f.facing * a.dash * (f.atkKind === "ultimate" ? 1 : Math.max(0, 1 - f.atkT / ae));
    } else friction(14);
    if (a.projectile && !f.spawned && f.atkT >= s) {
      f.spawned = true;
      const p = a.projectile;
      const x = p.atTarget ? o.x : f.x + f.facing * 50;
      const count = Math.max(1, Math.floor(p.count ?? 1));
      for (let index = 0; index < count; index++) {
        const offset = index - (count - 1) / 2;
        m.projectiles.push({
          owner: i,
          def: p,
          atk: a,
          atkKind: f.atkKind ?? "special",
          x,
          y: p.y + offset * (p.verticalSpacing ?? 0),
          vx: f.facing * p.speed,
          vy: (p.verticalSpeed ?? 0) + offset * (p.verticalSpread ?? 0),
          damageScale: 1 / count,
          age: 0,
          dead: false,
        });
      }
    }
    if (a.box && !f.hit && f.atkT >= s && f.atkT < ae) {
      const box = attackBox(f, a.box);
      if (overlap(box, hurtbox(o))) {
        f.hit = applyHit(m, f, o, a, f.x, (box.y0 + box.y1) / 2);
        if (f.atkKind === "ultimate") f.vx = 0;
      }
    }
    if (f.atkT >= total) {
      f.state = grounded ? "idle" : "jump";
      f.atk = null;
      f.atkKind = null;
      f.t = 0;
    }
  } else {
    if (grounded) f.facing = o.x >= f.x ? 1 : -1;
    if (c.ultimate && f.meter >= ULT_COST && startAttack(m, f, "ultimate")) {
      /* started */
    } else if (c.special) startAttack(m, f, "special");
    else if (c.heavy) startAttack(m, f, "heavy");
    else if (c.light) startAttack(m, f, "light");
    else if (grounded) {
      const prev = f.state;
      if (c.block) {
        f.state = "block";
        f.vx = 0;
      } else if (c.down) {
        f.state = "crouch";
        f.vx = 0;
      } else if (c.up) {
        const dir = (c.right ? 1 : 0) - (c.left ? 1 : 0);
        f.vy = f.def.jumpVel;
        f.vx = dir * f.def.walkSpeed * 1.15;
        f.state = "jump";
        m.events.push("jump");
      } else {
        const dir = (c.right ? 1 : 0) - (c.left ? 1 : 0);
        f.vx = dir * f.def.walkSpeed * (dir === f.facing ? 1 : 0.75);
        f.state = dir ? "walk" : "idle";
      }
      if (prev !== f.state) f.t = 0;
    } else f.state = "jump";
  }

  // Physics
  if (f.y > 0 || f.vy > 0) f.vy -= GRAVITY * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y < 0) {
    f.y = 0;
    if (f.vy < -600) fx(m, "dust", f.x, 0, "#8a7a70", 1, 0.35);
    f.vy = 0;
    if (f.state === "jump") {
      f.state = "idle";
      f.t = 0;
    }
  }
  f.x = Math.max(WALL, Math.min(WORLD_W - WALL, f.x));
}

function separate(m: Match) {
  const [a, b] = m.fighters;
  if (a.state === "ko" || b.state === "ko") return;
  const dx = b.x - a.x;
  const min = 64;
  if (Math.abs(dx) < min && Math.abs(a.y - b.y) < 110) {
    const push = (min - Math.abs(dx)) / 2;
    const s = dx === 0 ? a.facing : Math.sign(dx);
    a.x -= s * push;
    b.x += s * push;
    for (const f of [a, b]) f.x = Math.max(WALL, Math.min(WORLD_W - WALL, f.x));
    // Resolve wall pinning
    if (Math.abs(b.x - a.x) < min - 1) {
      if (a.x <= WALL + 1) b.x = a.x + min;
      else if (b.x <= WALL + 1) a.x = b.x + min;
      else if (a.x >= WORLD_W - WALL - 1) b.x = a.x - min;
      else if (b.x >= WORLD_W - WALL - 1) a.x = b.x - min;
    }
  }
}

function updateProjectiles(m: Match, dt: number) {
  for (const p of m.projectiles) {
    p.age += dt;
    p.x += p.vx * dt;
    if (p.def.gravity !== undefined) {
      p.y += p.vy * dt;
      p.vy -= p.def.gravity * dt;
    }
    if (p.age > p.def.life || p.x < -100 || p.x > WORLD_W + 100) p.dead = true;
    if (p.dead) continue;
    const target = m.fighters[p.owner === 0 ? 1 : 0];
    const pb = { x0: p.x - p.def.w / 2, x1: p.x + p.def.w / 2, y0: p.y, y1: p.y + p.def.h };
    // Pillars telegraph briefly before becoming active
    const active = p.def.kind !== "pillar" || p.age > 0.12;
    if (active && !p.spent && overlap(pb, hurtbox(target))) {
      applyHit(
        m,
        m.fighters[p.owner],
        target,
        p.atk,
        p.def.kind === "pillar" ? m.fighters[p.owner].x : p.x - p.vx * 0.05,
        (pb.y0 + Math.min(pb.y1, target.y + 120)) / 2,
        {
          damageScale: p.damageScale,
          isAbility: p.atkKind === "special" || p.atkKind === "ultimate",
        },
      );
      if (p.def.kind === "pillar") p.spent = true;
      else p.dead = true;
    }
  }
  // Opposing projectiles cancel
  for (const a of m.projectiles)
    for (const b of m.projectiles) {
      if (
        a === b ||
        a.dead ||
        b.dead ||
        a.owner === b.owner ||
        a.def.kind === "pillar" ||
        b.def.kind === "pillar"
      )
        continue;
      if (
        Math.abs(a.x - b.x) < (a.def.w + b.def.w) / 2 &&
        a.y < b.y + b.def.h &&
        b.y < a.y + a.def.h
      ) {
        a.dead = b.dead = true;
        fx(m, "ring", (a.x + b.x) / 2, 80, "#ffffff", 1.5, 0.4);
        m.events.push("block");
      }
    }
  m.projectiles = m.projectiles.filter((p) => !p.dead);
}

export function stepMatch(m: Match, rawDt: number, ctrls: [Controls, Controls]) {
  m.time += rawDt;
  for (const e of m.effects) e.t += rawDt;
  m.effects = m.effects.filter((e) => e.t < e.life);
  m.flash = Math.max(0, m.flash - rawDt * 2.2);
  m.superT = Math.max(0, m.superT - rawDt);
  m.shake = Math.max(0, m.shake - rawDt * 40);
  if (m.hitstop > 0) {
    m.hitstop -= rawDt;
    return;
  }
  const dt = rawDt * m.slowmo;
  m.phaseT += rawDt;
  const act = m.phase === "fight";
  updateFighter(m, 0, act ? ctrls[0] : NO_INPUT, dt);
  updateFighter(m, 1, act ? ctrls[1] : NO_INPUT, dt);
  separate(m);
  updateProjectiles(m, dt);

  const [a, b] = m.fighters;
  if (m.phase === "intro") {
    const final = m.wins[0] === ROUNDS_TO_WIN - 1 && m.wins[1] === ROUNDS_TO_WIN - 1;
    if (m.phaseT < 1.3) m.banner = final ? "FINAL ROUND" : `ROUND ${m.round}`;
    else {
      if (m.banner !== "FIGHT!") m.events.push("fight");
      m.banner = "FIGHT!";
    }
    if (m.phaseT > 1.9) {
      m.phase = "fight";
      m.phaseT = 0;
      m.banner = "";
    }
  } else if (m.phase === "fight") {
    m.timer = Math.max(0, m.timer - dt);
    const aKo = a.hp <= 0,
      bKo = b.hp <= 0;
    if (aKo || bKo || m.timer <= 0) {
      let w: 0 | 1 | -1;
      if (aKo && bKo) w = -1;
      else if (aKo) w = 1;
      else if (bKo) w = 0;
      else {
        const ra = a.hp / a.def.maxHp,
          rb = b.hp / b.def.maxHp;
        w = ra === rb ? -1 : ra > rb ? 0 : 1;
      }
      if (w !== -1) m.wins[w]++;
      m.phase = "ko";
      m.phaseT = 0;
      m.banner = aKo || bKo ? "K.O." : "TIME";
      m.slowmo = aKo || bKo ? 0.35 : 1;
      m.events.push("ko");
      (m as Match & { roundWinner?: number }).roundWinner = w;
    }
  } else if (m.phase === "ko") {
    if (m.phaseT > 1.1) m.slowmo = 1;
    const w = ((m as Match & { roundWinner?: number }).roundWinner ?? -1) as 0 | 1 | -1;
    if (m.phaseT > 1.5) {
      m.banner = w === -1 ? "DRAW" : `${m.fighters[w].def.name} WINS`;
      if (
        w !== -1 &&
        m.fighters[w].state !== "attack" &&
        m.fighters[w].hp > 0 &&
        m.fighters[w].state !== "win"
      ) {
        m.fighters[w].state = "win";
        m.fighters[w].t = 0;
      }
    }
    if (m.phaseT > 3.2) {
      const champ = m.wins[0] >= ROUNDS_TO_WIN ? 0 : m.wins[1] >= ROUNDS_TO_WIN ? 1 : null;
      if (champ !== null) {
        m.phase = "matchEnd";
        m.phaseT = 0;
        m.matchWinner = champ;
        m.banner = `${m.fighters[champ].def.name} VICTORIOUS`;
        m.events.push("win");
      } else if (m.round >= 9) {
        m.phase = "matchEnd";
        m.phaseT = 0;
        m.matchWinner = -1;
        m.banner = "DRAW";
      } else {
        m.round++;
        resetRound(m);
      }
    }
  }
}
