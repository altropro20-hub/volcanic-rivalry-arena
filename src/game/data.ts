// Content registry: fighters and biomes. Pure data, no React / DOM.
export type AttackKind = "light" | "heavy" | "special" | "ultimate";
export type BiomeId = "volcanic" | "frozen" | "jungle" | "cyber";
export type FighterId = "kito" | "raku";

export interface Box {
  x: number; // distance from fighter center to near edge (in facing direction)
  y: number; // bottom, measured up from feet
  w: number;
  h: number;
}

export interface ProjectileDef {
  kind: "bolt" | "firewave" | "pillar";
  speed: number;
  w: number;
  h: number;
  y: number;
  life: number;
  atTarget?: boolean; // spawns under the opponent instead of at the hand
}

export interface AttackDef {
  name: string;
  startup: number;
  active: number;
  recovery: number;
  damage: number;
  chip: number;
  hitstun: number;
  blockstun: number;
  knockback: number;
  launch?: number;
  box?: Box;
  meterGain: number;
  projectile?: ProjectileDef;
  dash?: number;
  dashFromStart?: boolean;
  superFlash?: boolean;
}

export interface FighterDef {
  id: FighterId;
  name: string;
  title: string;
  colors: { primary: string; secondary: string; glow: string; dark: string; skin: string };
  build: "agile" | "power";
  maxHp: number;
  walkSpeed: number;
  jumpVel: number;
  knockbackTaken: number;
  homeBiome: BiomeId;
  homeAdvantage: { meterMultiplier: number; abilityDamageMultiplier: number; description: string };
  blurb: string;
  attacks: Record<AttackKind, AttackDef>;
}

export const ULT_COST = 100;

export const FIGHTERS: Record<FighterId, FighterDef> = {
  kito: {
    id: "kito",
    name: "KITO",
    title: "The Storm Warrior",
    colors: {
      primary: "#3aa8ff",
      secondary: "#f2f7ff",
      glow: "#9fe0ff",
      dark: "#12233f",
      skin: "#c99a74",
    },
    build: "agile",
    maxHp: 100,
    walkSpeed: 300,
    jumpVel: 1050,
    knockbackTaken: 1.1,
    homeBiome: "cyber",
    homeAdvantage: {
      meterMultiplier: 1.1,
      abilityDamageMultiplier: 1,
      description: "Storm charge: +10% energy gained from combat.",
    },
    blurb: "Masked and quick. Strikes like a thunderclap and is gone before the echo.",
    attacks: {
      light: {
        name: "Spark Jab",
        startup: 0.07,
        active: 0.08,
        recovery: 0.14,
        damage: 4,
        chip: 0.5,
        hitstun: 0.26,
        blockstun: 0.15,
        knockback: 170,
        box: { x: 15, y: 95, w: 70, h: 30 },
        meterGain: 6,
      },
      heavy: {
        name: "Thunder Kick",
        startup: 0.17,
        active: 0.1,
        recovery: 0.3,
        damage: 9,
        chip: 1.5,
        hitstun: 0.42,
        blockstun: 0.24,
        knockback: 420,
        box: { x: 15, y: 55, w: 95, h: 45 },
        meterGain: 11,
      },
      special: {
        name: "Lightning Lance",
        startup: 0.2,
        active: 0.05,
        recovery: 0.34,
        damage: 8,
        chip: 2,
        hitstun: 0.45,
        blockstun: 0.25,
        knockback: 320,
        meterGain: 8,
        dash: 260,
        projectile: { kind: "bolt", speed: 950, w: 80, h: 34, y: 88, life: 1.1 },
      },
      ultimate: {
        name: "STORM RUSH",
        startup: 0.3,
        active: 0.42,
        recovery: 0.5,
        damage: 28,
        chip: 6,
        hitstun: 1.0,
        blockstun: 0.5,
        knockback: 650,
        launch: 750,
        box: { x: -20, y: 10, w: 130, h: 150 },
        meterGain: 0,
        dash: 1500,
        superFlash: true,
      },
    },
  },
  raku: {
    id: "raku",
    name: "RAKU",
    title: "The Ember King",
    colors: {
      primary: "#ff5a1f",
      secondary: "#ffc04a",
      glow: "#ff9a3c",
      dark: "#3a120a",
      skin: "#7a4a30",
    },
    build: "power",
    maxHp: 110,
    walkSpeed: 230,
    jumpVel: 960,
    knockbackTaken: 0.85,
    homeBiome: "volcanic",
    homeAdvantage: {
      meterMultiplier: 1,
      abilityDamageMultiplier: 1.05,
      description: "Ember power: +5% unblocked special and ultimate damage.",
    },
    blurb: "A crowned brute of the magma throne. Slow to start, ruinous to stand against.",
    attacks: {
      light: {
        name: "Ember Fist",
        startup: 0.09,
        active: 0.08,
        recovery: 0.18,
        damage: 5,
        chip: 0.6,
        hitstun: 0.26,
        blockstun: 0.16,
        knockback: 200,
        box: { x: 18, y: 95, w: 75, h: 32 },
        meterGain: 6,
      },
      heavy: {
        name: "Magma Hammer",
        startup: 0.26,
        active: 0.12,
        recovery: 0.38,
        damage: 13,
        chip: 2,
        hitstun: 0.5,
        blockstun: 0.3,
        knockback: 560,
        box: { x: 15, y: 40, w: 110, h: 75 },
        meterGain: 12,
      },
      special: {
        name: "Fire Wave",
        startup: 0.28,
        active: 0.05,
        recovery: 0.45,
        damage: 10,
        chip: 2.5,
        hitstun: 0.5,
        blockstun: 0.28,
        knockback: 360,
        meterGain: 9,
        projectile: { kind: "firewave", speed: 620, w: 90, h: 75, y: 0, life: 1.6 },
      },
      ultimate: {
        name: "ERUPTION",
        startup: 0.45,
        active: 0.1,
        recovery: 0.7,
        damage: 32,
        chip: 7,
        hitstun: 1.1,
        blockstun: 0.5,
        knockback: 300,
        launch: 950,
        meterGain: 0,
        superFlash: true,
        projectile: { kind: "pillar", speed: 0, w: 170, h: 420, y: 0, life: 0.75, atTarget: true },
      },
    },
  },
};

export interface BiomeDef {
  id: BiomeId;
  name: string;
  description: string;
  available: boolean;
}

export function homeAdvantage(id: FighterId, biome: BiomeId) {
  const fighter = FIGHTERS[id];
  return fighter.homeBiome === biome ? fighter.homeAdvantage : null;
}

// Arena visuals remain separate from the registry-driven home bonuses.
export const BIOMES: BiomeDef[] = [
  {
    id: "volcanic",
    name: "Volcanic Kingdom",
    description: "A magma throne ringed by lava falls and burning braziers.",
    available: true,
  },
  {
    id: "frozen",
    name: "Frozen Wasteland",
    description: "A glacier fortress under shimmering aurora and drifting snow.",
    available: true,
  },
  {
    id: "jungle",
    name: "Mystic Jungle",
    description: "An overgrown temple of giant trees, vines, mist and fireflies.",
    available: true,
  },
  {
    id: "cyber",
    name: "Cyber City",
    description: "A neon skyline of holograms and pulsing light rails.",
    available: true,
  },
];
