// Content registry: fighters and biomes. Pure data, no React / DOM.
export type AttackKind = "light" | "heavy" | "special" | "ultimate";
export type BiomeId = "volcanic" | "frozen" | "jungle" | "cyber";
export const FIGHTER_IDS = ["kito", "raku", "vexa", "thorn", "z3ro", "nyx", "skullface"] as const;
export type FighterId = (typeof FIGHTER_IDS)[number];

export interface Box {
  x: number; // distance from fighter center to near edge (in facing direction)
  y: number; // bottom, measured up from feet
  w: number;
  h: number;
}

export interface ProjectileDef {
  kind: "bolt" | "firewave" | "pillar" | "ice" | "vine" | "pulse" | "shadow" | "arrow" | "ghost";
  speed: number;
  w: number;
  h: number;
  y: number;
  life: number;
  atTarget?: boolean; // spawns under the opponent instead of at the hand
  verticalSpeed?: number;
  gravity?: number;
  count?: number;
  verticalSpread?: number;
  verticalSpacing?: number;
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
  homeBiome: BiomeId | null;
  homeAdvantage: {
    meterMultiplier: number;
    abilityDamageMultiplier: number;
    description: string;
  } | null;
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
  vexa: {
    id: "vexa",
    name: "VEXA",
    title: "The Frost Queen",
    colors: {
      primary: "#73d8f5",
      secondary: "#e8fbff",
      glow: "#a9f4ff",
      dark: "#15344d",
      skin: "#d7b9ad",
    },
    build: "agile",
    maxHp: 98,
    walkSpeed: 280,
    jumpVel: 1010,
    knockbackTaken: 1,
    homeBiome: "frozen",
    homeAdvantage: {
      meterMultiplier: 1.08,
      abilityDamageMultiplier: 1,
      description: "Frost focus: +8% energy gained from combat.",
    },
    blurb: "A glacier-born sovereign who shapes the cold into precise strikes.",
    attacks: {
      light: {
        name: "Frost Needle",
        startup: 0.08,
        active: 0.08,
        recovery: 0.16,
        damage: 4,
        chip: 0.5,
        hitstun: 0.28,
        blockstun: 0.16,
        knockback: 180,
        box: { x: 15, y: 92, w: 72, h: 32 },
        meterGain: 6,
      },
      heavy: {
        name: "Glacial Crescent",
        startup: 0.2,
        active: 0.12,
        recovery: 0.32,
        damage: 10,
        chip: 1.5,
        hitstun: 0.44,
        blockstun: 0.24,
        knockback: 390,
        box: { x: 12, y: 50, w: 100, h: 52 },
        meterGain: 11,
      },
      special: {
        name: "Crystal Lance",
        startup: 0.24,
        active: 0.05,
        recovery: 0.38,
        damage: 8,
        chip: 2,
        hitstun: 0.44,
        blockstun: 0.24,
        knockback: 310,
        meterGain: 8,
        projectile: { kind: "ice", speed: 780, w: 76, h: 38, y: 92, life: 1.1 },
      },
      ultimate: {
        name: "WHITEOUT",
        startup: 0.4,
        active: 0.12,
        recovery: 0.62,
        damage: 30,
        chip: 6,
        hitstun: 1,
        blockstun: 0.5,
        knockback: 300,
        launch: 800,
        meterGain: 0,
        superFlash: true,
        projectile: { kind: "pillar", speed: 0, w: 170, h: 400, y: 0, life: 0.8, atTarget: true },
      },
    },
  },
  thorn: {
    id: "thorn",
    name: "THORN",
    title: "The Jungle Guardian",
    colors: {
      primary: "#65bd62",
      secondary: "#d5ed83",
      glow: "#a8ff82",
      dark: "#183b25",
      skin: "#95633e",
    },
    build: "power",
    maxHp: 108,
    walkSpeed: 245,
    jumpVel: 930,
    knockbackTaken: 0.9,
    homeBiome: "jungle",
    homeAdvantage: {
      meterMultiplier: 1.08,
      abilityDamageMultiplier: 1,
      description: "Wild growth: +8% energy gained from combat.",
    },
    blurb: "An ancient protector whose living armor answers every threat.",
    attacks: {
      light: {
        name: "Quickdraw Arrow",
        startup: 0.1,
        active: 0.05,
        recovery: 0.24,
        damage: 5,
        chip: 0.6,
        hitstun: 0.28,
        blockstun: 0.16,
        knockback: 205,
        meterGain: 6,
        projectile: {
          kind: "arrow",
          speed: 880,
          w: 46,
          h: 12,
          y: 88,
          life: 1.2,
          verticalSpeed: 115,
          gravity: 420,
        },
      },
      heavy: {
        name: "Piercing Longshot",
        startup: 0.25,
        active: 0.05,
        recovery: 0.38,
        damage: 12,
        chip: 1.8,
        hitstun: 0.48,
        blockstun: 0.28,
        knockback: 500,
        meterGain: 12,
        projectile: {
          kind: "arrow",
          speed: 760,
          w: 70,
          h: 16,
          y: 102,
          life: 1.4,
          verticalSpeed: 160,
          gravity: 470,
        },
      },
      special: {
        name: "Vine Snare",
        startup: 0.27,
        active: 0.05,
        recovery: 0.43,
        damage: 9,
        chip: 2,
        hitstun: 0.48,
        blockstun: 0.26,
        knockback: 330,
        meterGain: 8,
        projectile: {
          kind: "vine",
          speed: 720,
          w: 84,
          h: 28,
          y: 96,
          life: 1.3,
          verticalSpeed: 100,
          gravity: 380,
        },
      },
      ultimate: {
        name: "VERDANT VOLLEY",
        startup: 0.42,
        active: 0.12,
        recovery: 0.68,
        damage: 31,
        chip: 6.5,
        hitstun: 1.05,
        blockstun: 0.5,
        knockback: 320,
        launch: 900,
        meterGain: 0,
        superFlash: true,
        projectile: {
          kind: "vine",
          speed: 820,
          w: 116,
          h: 42,
          y: 98,
          life: 1.3,
          verticalSpeed: 130,
          gravity: 420,
          count: 5,
          verticalSpread: 55,
          verticalSpacing: 12,
        },
      },
    },
  },
  z3ro: {
    id: "z3ro",
    name: "Z3RO",
    title: "The Cyber Assassin",
    colors: {
      primary: "#24d8d1",
      secondary: "#d4fffb",
      glow: "#60fff2",
      dark: "#102b38",
      skin: "#9caeb8",
    },
    build: "agile",
    maxHp: 96,
    walkSpeed: 315,
    jumpVel: 1030,
    knockbackTaken: 1.08,
    homeBiome: "cyber",
    homeAdvantage: {
      meterMultiplier: 1.08,
      abilityDamageMultiplier: 1,
      description: "Overclock: +8% energy gained from combat.",
    },
    blurb: "A silent blade-for-hire, moving between targets in a pulse of light.",
    attacks: {
      light: {
        name: "Arc Cut",
        startup: 0.07,
        active: 0.08,
        recovery: 0.15,
        damage: 4,
        chip: 0.5,
        hitstun: 0.26,
        blockstun: 0.15,
        knockback: 175,
        box: { x: 15, y: 92, w: 76, h: 32 },
        meterGain: 6,
      },
      heavy: {
        name: "Twin Pulse",
        startup: 0.18,
        active: 0.1,
        recovery: 0.3,
        damage: 9,
        chip: 1.5,
        hitstun: 0.42,
        blockstun: 0.24,
        knockback: 410,
        box: { x: 12, y: 50, w: 98, h: 50 },
        meterGain: 11,
      },
      special: {
        name: "Ion Shuriken",
        startup: 0.2,
        active: 0.05,
        recovery: 0.35,
        damage: 8,
        chip: 2,
        hitstun: 0.44,
        blockstun: 0.24,
        knockback: 320,
        meterGain: 8,
        projectile: { kind: "pulse", speed: 900, w: 70, h: 36, y: 92, life: 1 },
      },
      ultimate: {
        name: "ZERO-DAY",
        startup: 0.28,
        active: 0.4,
        recovery: 0.54,
        damage: 29,
        chip: 6,
        hitstun: 1,
        blockstun: 0.5,
        knockback: 620,
        launch: 760,
        box: { x: -18, y: 12, w: 132, h: 148 },
        meterGain: 0,
        dash: 1370,
        superFlash: true,
      },
    },
  },
  nyx: {
    id: "nyx",
    name: "NYX",
    title: "The Shadow Reaper",
    colors: {
      primary: "#a28acb",
      secondary: "#e6ddf5",
      glow: "#c7aaff",
      dark: "#211a32",
      skin: "#957d91",
    },
    build: "agile",
    maxHp: 100,
    walkSpeed: 295,
    jumpVel: 1000,
    knockbackTaken: 1,
    homeBiome: null,
    homeAdvantage: null,
    blurb: "A quiet reaper who slips through darkness and strikes without warning.",
    attacks: {
      light: {
        name: "Shade Slice",
        startup: 0.08,
        active: 0.08,
        recovery: 0.16,
        damage: 4,
        chip: 0.5,
        hitstun: 0.28,
        blockstun: 0.16,
        knockback: 185,
        box: { x: 14, y: 92, w: 78, h: 34 },
        meterGain: 6,
      },
      heavy: {
        name: "Eclipse Scythe",
        startup: 0.22,
        active: 0.12,
        recovery: 0.34,
        damage: 10,
        chip: 1.7,
        hitstun: 0.46,
        blockstun: 0.26,
        knockback: 430,
        box: { x: 10, y: 42, w: 118, h: 76 },
        meterGain: 11,
      },
      special: {
        name: "Umbral Step",
        startup: 0.2,
        active: 0.06,
        recovery: 0.4,
        damage: 8,
        chip: 2,
        hitstun: 0.46,
        blockstun: 0.24,
        knockback: 340,
        meterGain: 8,
        dash: 230,
        projectile: { kind: "shadow", speed: 720, w: 82, h: 40, y: 88, life: 1.1 },
      },
      ultimate: {
        name: "NIGHTFALL",
        startup: 0.38,
        active: 0.12,
        recovery: 0.65,
        damage: 30,
        chip: 6,
        hitstun: 1.05,
        blockstun: 0.5,
        knockback: 350,
        launch: 840,
        meterGain: 0,
        superFlash: true,
        projectile: { kind: "pillar", speed: 0, w: 174, h: 400, y: 0, life: 0.82, atTarget: true },
      },
    },
  },
  skullface: {
    id: "skullface",
    name: "SKULL FACE",
    title: "The Underworld Summoner",
    colors: {
      primary: "#8b4b50",
      secondary: "#f0d8ad",
      glow: "#48cfff",
      dark: "#171923",
      skin: "#c2a77e",
    },
    build: "power",
    maxHp: 104,
    walkSpeed: 255,
    jumpVel: 960,
    knockbackTaken: 0.95,
    homeBiome: null,
    homeAdvantage: null,
    blurb: "A flame-crowned revenant who calls lost souls up from the underworld.",
    attacks: {
      light: {
        name: "Bone Clutch",
        startup: 0.09,
        active: 0.08,
        recovery: 0.17,
        damage: 5,
        chip: 0.6,
        hitstun: 0.3,
        blockstun: 0.16,
        knockback: 195,
        box: { x: 15, y: 91, w: 78, h: 34 },
        meterGain: 6,
      },
      heavy: {
        name: "Gravebreaker",
        startup: 0.24,
        active: 0.1,
        recovery: 0.36,
        damage: 11,
        chip: 1.8,
        hitstun: 0.48,
        blockstun: 0.27,
        knockback: 440,
        box: { x: 12, y: 48, w: 110, h: 62 },
        meterGain: 11,
      },
      special: {
        name: "WRAITH CALL",
        startup: 0.28,
        active: 0.06,
        recovery: 0.43,
        damage: 9,
        chip: 2.2,
        hitstun: 0.46,
        blockstun: 0.25,
        knockback: 330,
        meterGain: 8,
        projectile: {
          kind: "ghost",
          speed: 700,
          w: 54,
          h: 62,
          y: 10,
          life: 1.3,
          verticalSpeed: 180,
          gravity: 260,
        },
      },
      ultimate: {
        name: "UNDERWORLD LEGION",
        startup: 0.42,
        active: 0.1,
        recovery: 0.65,
        damage: 30,
        chip: 6,
        hitstun: 1.05,
        blockstun: 0.5,
        knockback: 380,
        launch: 800,
        meterGain: 0,
        superFlash: true,
        projectile: {
          kind: "ghost",
          speed: 850,
          w: 58,
          h: 68,
          y: 8,
          life: 1.15,
          verticalSpeed: 175,
          gravity: 250,
          count: 3,
          verticalSpread: 45,
          verticalSpacing: 8,
        },
      },
    },
  },
};

export function cpuOpponent(id: FighterId): FighterId {
  const nextIndex = (FIGHTER_IDS.indexOf(id) + 1) % FIGHTER_IDS.length;
  return FIGHTER_IDS.find((_, index) => index === nextIndex) ?? "raku";
}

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
