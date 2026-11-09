import type { SoundEvent } from "./sim";

/** Tiny procedural WebAudio sound kit. Created lazily on first user gesture. */
export class Sfx {
  enabled = true;
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private master: GainNode | null = null;

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.6;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  private tone(
    freq: number,
    end: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    delay = 0,
  ) {
    const c = this.ctx!,
      t = c.currentTime + delay;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  private burst(dur: number, freq: number, vol: number, q = 1, delay = 0) {
    const c = this.ctx!,
      t = c.currentTime + delay;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + dur);
  }

  play(e: SoundEvent) {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    switch (e) {
      case "hitLight":
        this.burst(0.08, 1800, 0.8, 2);
        this.tone(220, 90, 0.08, "square", 0.25);
        break;
      case "hitHeavy":
        this.burst(0.18, 700, 1, 1);
        this.tone(140, 40, 0.2, "sawtooth", 0.4);
        break;
      case "block":
        this.tone(1200, 900, 0.07, "triangle", 0.3);
        this.burst(0.05, 4000, 0.3, 4);
        break;
      case "whoosh":
        this.burst(0.12, 2500, 0.25, 0.7);
        break;
      case "special":
        this.burst(0.3, 1200, 0.5, 0.6);
        this.tone(600, 1500, 0.25, "sawtooth", 0.15);
        break;
      case "ultimate":
        this.tone(80, 400, 0.6, "sawtooth", 0.35);
        this.burst(0.7, 500, 0.6, 0.5);
        this.tone(880, 1760, 0.4, "square", 0.08, 0.2);
        break;
      case "ko":
        this.tone(300, 50, 0.9, "sawtooth", 0.4);
        this.burst(0.6, 300, 0.8, 0.5);
        break;
      case "round":
        this.tone(440, 440, 0.15, "square", 0.15);
        this.tone(660, 660, 0.25, "square", 0.15, 0.18);
        break;
      case "fight":
        this.tone(330, 990, 0.3, "sawtooth", 0.25);
        this.burst(0.3, 900, 0.4, 0.8);
        break;
      case "jump":
        this.tone(300, 600, 0.08, "triangle", 0.12);
        break;
      case "win":
        [523, 659, 784, 1046].forEach((n, i) => this.tone(n, n, 0.25, "triangle", 0.2, i * 0.14));
        break;
    }
  }
}
