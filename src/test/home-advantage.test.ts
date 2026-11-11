import { describe, expect, it } from "vitest";
import { BIOMES, FIGHTERS, homeAdvantage, type FighterId } from "@/game/data";
import { applyHit, createMatch, NO_INPUT, stepMatch } from "@/game/sim";

describe("Home advantages", () => {
  it("activates only Kito/Cyber City and Raku/Volcanic Kingdom", () => {
    for (const id of ["kito", "raku"] as FighterId[]) {
      for (const arena of BIOMES) {
        expect(homeAdvantage(id, arena.id) !== null).toBe(
          (id === "kito" && arena.id === "cyber") || (id === "raku" && arena.id === "volcanic"),
        );
      }
    }
    expect(FIGHTERS.kito.homeBiome).toBe("cyber");
    expect(FIGHTERS.raku.homeBiome).toBe("volcanic");
  });

  it("gives Kito 10% more combat energy on either side, including blocks and received hits", () => {
    for (const side of [0, 1] as const) {
      const m =
        side === 0 ? createMatch("kito", "raku", "cyber") : createMatch("raku", "kito", "cyber");
      const kito = m.fighters[side];
      const raku = m.fighters[side === 0 ? 1 : 0];
      applyHit(m, kito, raku, kito.def.attacks.light, kito.x, 90);
      expect(kito.meter).toBeCloseTo(6.6);
      expect(raku.hp).toBe(106);
      applyHit(m, raku, kito, raku.def.attacks.light, raku.x, 90);
      expect(kito.meter).toBeCloseTo(6.6 + 3.96);
      kito.state = "block";
      applyHit(m, raku, kito, raku.def.attacks.light, raku.x, 90);
      expect(kito.meter).toBeCloseTo(6.6 + 3.96 + 2.64);
      kito.state = "idle";
      raku.state = "block";
      applyHit(m, kito, raku, kito.def.attacks.light, kito.x, 90);
      expect(kito.meter).toBeCloseTo(16.5);
      kito.meter = 99;
      applyHit(m, kito, raku, kito.def.attacks.light, kito.x, 90);
      expect(kito.meter).toBe(100);
    }
  });

  it("boosts only Raku's unblocked abilities by 5%, on either side", () => {
    for (const side of [0, 1] as const) {
      for (const kind of ["light", "heavy", "special", "ultimate"] as const) {
        const m =
          side === 0
            ? createMatch("raku", "kito", "volcanic")
            : createMatch("kito", "raku", "volcanic");
        const raku = m.fighters[side];
        const kito = m.fighters[side === 0 ? 1 : 0];
        const attack = raku.def.attacks[kind];
        applyHit(m, raku, kito, attack, raku.x, 90);
        const expected = { light: 5, heavy: 13, special: 10.5, ultimate: 33.6 }[kind];
        expect(kito.hp).toBeCloseTo(100 - expected);
        kito.hp = 100;
        kito.state = "block";
        applyHit(m, raku, kito, attack, raku.x, 90);
        expect(kito.hp).toBe(100 - attack.chip);
      }
    }
  });

  it("leaves damage and energy unchanged away from home", () => {
    for (const biome of ["frozen", "jungle"] as const) {
      const m = createMatch("kito", "raku", biome);
      const [kito, raku] = m.fighters;
      applyHit(m, kito, raku, kito.def.attacks.light, kito.x, 90);
      expect(kito.meter).toBe(6);
      applyHit(m, raku, kito, raku.def.attacks.special, raku.x, 90);
      expect(kito.hp).toBe(90);
    }
  });

  it("preserves the arena and bonus through round resets", () => {
    const m = createMatch("kito", "raku", "cyber");
    m.phase = "ko";
    m.phaseT = 3.3;
    stepMatch(m, 0.01, [NO_INPUT, NO_INPUT]);
    expect(m.round).toBe(2);
    expect(m.biome).toBe("cyber");
    applyHit(m, m.fighters[0], m.fighters[1], FIGHTERS.kito.attacks.light, 330, 90);
    expect(m.fighters[0].meter).toBeCloseTo(6.6);
  });
});
