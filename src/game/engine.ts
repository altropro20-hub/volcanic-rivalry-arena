// Owns the requestAnimationFrame loop. React only mounts/unmounts it.
import { CpuBrain, type Difficulty } from "./ai";
import type { Sfx } from "./audio";
import type { BiomeId, FighterId } from "./data";
import { InputManager } from "./input";
import { Renderer } from "./render";
import { createMatch, stepMatch, type Match } from "./sim";

export interface EngineOptions {
  p1: FighterId;
  p2: FighterId;
  biome: BiomeId;
  difficulty: Difficulty;
  sfx: Sfx;
  touch: boolean;
  onMatchEnd: (winner: 0 | 1 | -1) => void;
  onPauseToggle: () => void;
}

export class GameEngine {
  match: Match;
  readonly input: InputManager;
  private renderer: Renderer;
  private brain: CpuBrain;
  private raf = 0;
  private last = 0;
  private paused = false;
  private ended = false;
  private ro: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: EngineOptions,
  ) {
    this.match = createMatch(opts.p1, opts.p2, opts.biome);
    this.input = new InputManager(opts.onPauseToggle);
    this.renderer = new Renderer(canvas, opts.biome);
    this.brain = new CpuBrain(opts.difficulty);
    this.ro = new ResizeObserver(() => this.resize());
  }

  private resize() {
    const r = this.canvas.getBoundingClientRect();
    if (r.width && r.height) this.renderer.resize(r.width, r.height, this.opts.touch);
  }

  start() {
    this.resize();
    this.ro.observe(this.canvas);
    this.input.attach();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    if (!this.paused) {
      const p1 = this.input.read();
      const p2 = this.brain.think(this.match, 1, dt);
      stepMatch(this.match, dt, [p1, p2]);
      for (const e of this.match.events) this.opts.sfx.play(e);
      this.match.events.length = 0;
      if (this.match.phase === "matchEnd" && !this.ended && this.match.phaseT > 1.2) {
        this.ended = true;
        this.opts.onMatchEnd(this.match.matchWinner ?? -1);
      }
    } else this.input.read();
    this.renderer.draw(this.match, now / 1000);
  };

  setPaused(p: boolean) {
    this.paused = p;
    this.input.clear();
    this.last = performance.now();
  }

  rematch() {
    this.match = createMatch(this.opts.p1, this.opts.p2, this.opts.biome);
    this.ended = false;
    this.setPaused(false);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.input.detach();
    this.ro.disconnect();
  }
}
