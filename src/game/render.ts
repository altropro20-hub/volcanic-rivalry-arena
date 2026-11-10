// Canvas 2D renderer for arenas (volcanic inline, others in arenas.ts), fighters, effects and HUD.
import { drawArenaBg, drawArenaFx } from "./arenas";
import { ULT_COST, type BiomeId } from "./data";
import { ROUNDS_TO_WIN, WORLD_W, type Fighter, type Match, type Projectile } from "./sim";

interface Ember {
  x: number;
  y: number;
  v: number;
  r: number;
  p: number;
}
type V = [number, number];

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private bg: HTMLCanvasElement;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private s = 1;
  private ox = 0;
  private gy = 0;
  private embers: Ember[] = [];
  private touchMode = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private biome: BiomeId = "volcanic",
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.bg = document.createElement("canvas");
    for (let i = 0; i < 70; i++)
      this.embers.push({
        x: Math.random(),
        y: Math.random(),
        v: 0.03 + Math.random() * 0.08,
        r: 0.6 + Math.random() * 1.8,
        p: Math.random() * 6,
      });
  }

  resize(w: number, h: number, touch: boolean) {
    this.touchMode = touch;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = w;
    this.H = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.s = Math.min(w / WORLD_W, h / 500);
    this.ox = (w - WORLD_W * this.s) / 2;
    this.gy = h * (touch ? 0.6 : 0.7);
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;
    const b = this.bg.getContext("2d")!;
    b.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.biome === "volcanic") this.drawBackground(b);
    else drawArenaBg(this.biome, b, this.geom());
  }

  private geom() {
    return { W: this.W, H: this.H, s: this.s, gy: this.gy, sx: (x: number) => this.sx(x) };
  }

  private sx(x: number) {
    return this.ox + x * this.s;
  }

  private drawBackground(c: CanvasRenderingContext2D) {
    const { W, H, s, gy } = this;
    const cx = W / 2;
    const sky = c.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, "#0b0809");
    sky.addColorStop(0.55, "#241010");
    sky.addColorStop(1, "#5a1a08");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    // Magma core
    const coreY = gy - 250 * s,
      coreR = 190 * s;
    const core = c.createRadialGradient(cx, coreY, 0, cx, coreY, coreR * 2.2);
    core.addColorStop(0, "#fff1b8");
    core.addColorStop(0.15, "#ffb340");
    core.addColorStop(0.4, "rgba(255,80,20,0.6)");
    core.addColorStop(1, "rgba(120,20,0,0)");
    c.fillStyle = core;
    c.beginPath();
    c.arc(cx, coreY, coreR * 2.2, 0, Math.PI * 2);
    c.fill();
    // Distant volcano ridge
    c.fillStyle = "#1c0e0c";
    c.beginPath();
    c.moveTo(0, gy - 120 * s);
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12) * W;
      c.lineTo(x, gy - (130 + Math.abs(Math.sin(i * 1.7)) * 90) * s);
    }
    c.lineTo(W, gy);
    c.lineTo(0, gy);
    c.fill();
    // Throne silhouette
    c.fillStyle = "#0d0707";
    c.beginPath();
    const tw = 70 * s,
      th = 210 * s,
      base = gy - 40 * s;
    c.moveTo(cx - tw * 1.6, base);
    c.lineTo(cx - tw * 1.6, base - 30 * s);
    c.lineTo(cx - tw, base - 30 * s);
    c.lineTo(cx - tw, base - th * 0.7);
    c.lineTo(cx - tw * 0.8, base - th);
    c.lineTo(cx - tw * 0.4, base - th * 0.82);
    c.lineTo(cx, base - th * 1.15);
    c.lineTo(cx + tw * 0.4, base - th * 0.82);
    c.lineTo(cx + tw * 0.8, base - th);
    c.lineTo(cx + tw, base - th * 0.7);
    c.lineTo(cx + tw, base - 30 * s);
    c.lineTo(cx + tw * 1.6, base - 30 * s);
    c.lineTo(cx + tw * 1.6, base);
    c.fill();
    c.strokeStyle = "rgba(255,120,40,0.5)";
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = "rgba(255,150,60,0.8)";
    c.beginPath();
    c.arc(cx, base - th * 0.62, 7 * s, 0, Math.PI * 2);
    c.fill();
    // Symmetric fortress (draw left half, mirror)
    const half = (flip: boolean) => {
      c.save();
      if (flip) {
        c.translate(W, 0);
        c.scale(-1, 1);
      }
      c.fillStyle = "#130b0b";
      const wallTop = gy - 170 * s;
      c.fillRect(0, wallTop, cx - 170 * s, gy - wallTop);
      for (let x = 0; x < cx - 170 * s; x += 26 * s)
        c.fillRect(x, wallTop - 12 * s, 14 * s, 12 * s);
      const towers = [this.ox + 40 * s, this.ox + 230 * s];
      towers.forEach((tx, i) => {
        const tH = (i === 0 ? 330 : 260) * s,
          tW = 70 * s;
        c.fillStyle = "#170d0c";
        c.fillRect(tx, gy - tH, tW, tH);
        c.beginPath();
        c.moveTo(tx - 8 * s, gy - tH);
        c.lineTo(tx + tW / 2, gy - tH - 60 * s);
        c.lineTo(tx + tW + 8 * s, gy - tH);
        c.fill();
        c.fillStyle = "rgba(255,130,40,0.75)";
        for (let k = 0; k < 3; k++)
          c.fillRect(tx + tW / 2 - 4 * s, gy - tH + 40 * s + k * 55 * s, 8 * s, 18 * s);
      });
      // Foreground obsidian pillar
      const px = this.ox + 120 * s - 30 * s;
      const pg = c.createLinearGradient(px, 0, px + 60 * s, 0);
      pg.addColorStop(0, "#0a0708");
      pg.addColorStop(0.35, "#3a2a2c");
      pg.addColorStop(0.5, "#5a4446");
      pg.addColorStop(1, "#0a0708");
      c.fillStyle = pg;
      c.fillRect(px, gy - 420 * s, 60 * s, 420 * s);
      c.fillStyle = "#1e1415";
      c.fillRect(px - 10 * s, gy - 420 * s, 80 * s, 16 * s);
      c.fillRect(px - 10 * s, gy - 30 * s, 80 * s, 16 * s);
      c.strokeStyle = "rgba(255,110,30,0.55)";
      c.lineWidth = 1.5 * s;
      c.beginPath();
      c.moveTo(px + 20 * s, gy - 380 * s);
      c.lineTo(px + 34 * s, gy - 300 * s);
      c.lineTo(px + 24 * s, gy - 220 * s);
      c.lineTo(px + 40 * s, gy - 120 * s);
      c.stroke();
      // Brazier stand
      const bx = this.ox + 215 * s;
      c.fillStyle = "#1a1112";
      c.fillRect(bx - 8 * s, gy - 120 * s, 16 * s, 90 * s);
      c.beginPath();
      c.moveTo(bx - 32 * s, gy - 132 * s);
      c.lineTo(bx + 32 * s, gy - 132 * s);
      c.lineTo(bx + 18 * s, gy - 112 * s);
      c.lineTo(bx - 18 * s, gy - 112 * s);
      c.fill();
      c.restore();
    };
    half(false);
    half(true);
    // Platform top (perspective)
    const back = gy - 32 * s,
      front = gy + 46 * s;
    const top = c.createLinearGradient(0, back, 0, front);
    top.addColorStop(0, "#2b2124");
    top.addColorStop(1, "#140f11");
    c.fillStyle = top;
    c.beginPath();
    c.moveTo(this.sx(30), back);
    c.lineTo(this.sx(970), back);
    c.lineTo(this.sx(1010) + 40 * s, front);
    c.lineTo(this.sx(-10) - 40 * s, front);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.05)";
    c.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      c.beginPath();
      c.moveTo(this.sx(30 + t * 940), back);
      c.lineTo(this.sx(-10 + t * 1020) - 40 * s + t * 80 * s, front);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(this.sx(10), gy + 6 * s);
    c.lineTo(this.sx(990), gy + 6 * s);
    c.stroke();
    // Front face
    const ff = c.createLinearGradient(0, front, 0, front + 50 * s);
    ff.addColorStop(0, "#0d090a");
    ff.addColorStop(1, "#1d0d08");
    c.fillStyle = ff;
    c.fillRect(this.sx(-10) - 40 * s, front, WORLD_W * s + 100 * s, 50 * s);
    c.strokeStyle = "#ff7a2a";
    c.globalAlpha = 0.7;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(this.sx(-10) - 40 * s, front);
    c.lineTo(this.sx(1010) + 40 * s, front);
    c.stroke();
    c.globalAlpha = 1;
  }

  private drawDynamicScene(c: CanvasRenderingContext2D, t: number) {
    const { W, H, s, gy } = this;
    // Lava falls behind fortress gaps
    for (const wx of [165, 835]) {
      const x = this.sx(wx),
        top = gy - 300 * s,
        w = 26 * s;
      const g = c.createLinearGradient(0, top, 0, gy);
      g.addColorStop(0, "#ff8c2a");
      g.addColorStop(1, "#c42a08");
      c.fillStyle = g;
      c.fillRect(x - w / 2, top, w, gy - 32 * s - top);
      c.fillStyle = "rgba(255,230,140,0.7)";
      for (let k = 0; k < 6; k++) {
        const yy = top + ((t * 160 + k * 55) % 300) * s;
        c.fillRect(x - w / 4 + Math.sin(k * 3) * w * 0.2, yy, 3 * s, 22 * s);
      }
    }
    // Lava channel below platform
    const ly = gy + 96 * s;
    const lg = c.createLinearGradient(0, ly, 0, H);
    lg.addColorStop(0, "#ffb347");
    lg.addColorStop(0.3, "#ff5a14");
    lg.addColorStop(1, "#5a0e02");
    c.fillStyle = lg;
    c.fillRect(0, ly, W, H - ly);
    c.strokeStyle = "rgba(255,240,170,0.5)";
    c.lineWidth = 2;
    for (let r = 0; r < 3; r++) {
      c.beginPath();
      const yy = ly + 10 * s + r * 22 * s;
      for (let x = 0; x <= W; x += 20)
        c.lineTo(x, yy + Math.sin(x * 0.02 + t * (1.5 + r) + r) * 4 * s);
      c.stroke();
    }
    // Braziers
    for (const wx of [215, 785]) this.flame(c, this.sx(wx), gy - 132 * s, 26 * s, t + wx);
    // Embers
    c.fillStyle = "#ffb050";
    for (const e of this.embers) {
      const y = (((e.y - t * e.v) % 1) + 1) % 1;
      const x = e.x * W + Math.sin(t * 1.3 + e.p) * 14;
      c.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * 2 + e.p));
      c.fillRect(x, y * H, e.r, e.r);
    }
    c.globalAlpha = 1;
  }

  private flame(c: CanvasRenderingContext2D, x: number, y: number, size: number, t: number) {
    const glow = c.createRadialGradient(x, y - size * 0.4, 0, x, y - size * 0.4, size * 2.4);
    glow.addColorStop(0, "rgba(255,170,60,0.45)");
    glow.addColorStop(1, "rgba(255,90,20,0)");
    c.fillStyle = glow;
    c.beginPath();
    c.arc(x, y - size * 0.4, size * 2.4, 0, Math.PI * 2);
    c.fill();
    const layers: [string, number][] = [
      ["#ff4a10", 1],
      ["#ff9a2a", 0.7],
      ["#ffe48a", 0.4],
    ];
    for (const [col, k] of layers) {
      const h = size * 1.6 * k * (1 + 0.15 * Math.sin(t * 13 + k * 5));
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - size * 0.7 * k, y);
      c.quadraticCurveTo(x - size * 0.6 * k, y - h * 0.6, x + Math.sin(t * 9) * size * 0.2, y - h);
      c.quadraticCurveTo(x + size * 0.6 * k, y - h * 0.6, x + size * 0.7 * k, y);
      c.fill();
    }
  }

  draw(m: Match, t: number) {
    const c = this.ctx;
    const { W, H, dpr } = this;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shx = m.shake ? (Math.random() - 0.5) * m.shake : 0,
      shy = m.shake ? (Math.random() - 0.5) * m.shake : 0;
    c.save();
    c.translate(shx, shy);
    c.drawImage(this.bg, 0, 0, W, H);
    if (this.biome === "volcanic") this.drawDynamicScene(c, t);
    else drawArenaFx(this.biome, c, this.geom(), t);
    if (m.superT > 0) {
      c.fillStyle = `rgba(0,0,0,${Math.min(0.55, m.superT)})`;
      c.fillRect(-20, -20, W + 40, H + 40);
    }
    for (const p of m.projectiles) if (p.def.kind === "pillar") this.drawProjectile(c, p, t);
    const order = [...m.fighters].sort(
      (a, b) => (a.state === "attack" ? 1 : 0) - (b.state === "attack" ? 1 : 0),
    );
    for (const f of order) this.drawFighter(c, f, t);
    for (const p of m.projectiles) if (p.def.kind !== "pillar") this.drawProjectile(c, p, t);
    this.drawEffects(c, m);
    c.restore();
    if (m.flash > 0) {
      c.globalAlpha = m.flash * 0.45;
      c.fillStyle = m.flashColor;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    this.drawHud(c, m, t);
    if (m.superT > 0)
      this.bigText(c, m.superText, H * 0.42, Math.min(1, m.superT * 3), m.flashColor, 0.09);
    if (m.banner)
      this.bigText(c, m.banner, H * 0.4, 1, "#ffd27a", m.banner.length > 10 ? 0.075 : 0.11);
  }

  private bigText(
    c: CanvasRenderingContext2D,
    text: string,
    y: number,
    alpha: number,
    color: string,
    k: number,
  ) {
    const size = Math.max(28, Math.min(this.W * k, 110));
    c.save();
    c.globalAlpha = alpha;
    c.font = `900 ${size}px Cinzel, Georgia, serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = size * 0.12;
    c.strokeStyle = "#1a0603";
    c.lineJoin = "round";
    c.strokeText(text, this.W / 2, y);
    const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    g.addColorStop(0, "#fff6d6");
    g.addColorStop(0.5, color);
    g.addColorStop(1, "#b8380c");
    c.fillStyle = g;
    c.fillText(text, this.W / 2, y);
    c.restore();
  }

  private drawProjectile(c: CanvasRenderingContext2D, p: Projectile, t: number) {
    const s = this.s,
      x = this.sx(p.x),
      base = this.gy - p.y * s;
    if (p.def.kind === "bolt") {
      const cy = base - (p.def.h * s) / 2;
      const g = c.createRadialGradient(x, cy, 0, x, cy, 60 * s);
      g.addColorStop(0, "rgba(200,240,255,0.9)");
      g.addColorStop(1, "rgba(60,160,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, cy, 70 * s, 34 * s, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#ffffff";
      c.lineWidth = 3 * s;
      c.beginPath();
      const dir = Math.sign(p.vx) || 1;
      for (let i = 0; i <= 8; i++)
        c.lineTo(x - dir * (50 - i * 12) * s, cy + (Math.random() - 0.5) * 22 * s);
      c.stroke();
      c.strokeStyle = "#5cc0ff";
      c.lineWidth = 1.5 * s;
      c.stroke();
    } else if (p.def.kind === "firewave") {
      for (let i = 0; i < 4; i++)
        this.flame(c, x + (i - 1.5) * 20 * s, base, (26 - Math.abs(i - 1.5) * 4) * s, t * 1.5 + i);
    } else {
      const k = Math.min(1, p.age / 0.12),
        w = p.def.w * s,
        h = p.def.h * s * k;
      const g = c.createLinearGradient(0, base, 0, base - h);
      g.addColorStop(0, "rgba(255,240,170,0.95)");
      g.addColorStop(0.4, "rgba(255,110,20,0.85)");
      g.addColorStop(1, "rgba(120,10,0,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w / 2, base);
      for (let i = 0; i <= 10; i++)
        c.lineTo(x - w / 2 + (w * i) / 10, base - h * (0.8 + 0.2 * Math.sin(t * 20 + i * 2)));
      c.lineTo(x + w / 2, base);
      c.fill();
      c.fillStyle = "rgba(255,200,90,0.4)";
      c.beginPath();
      c.ellipse(x, base, w * 0.8, 14 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  private drawEffects(c: CanvasRenderingContext2D, m: Match) {
    const s = this.s;
    for (const e of m.effects) {
      const k = e.t / e.life,
        x = this.sx(e.x),
        y = this.gy - e.y * s;
      c.globalAlpha = 1 - k;
      if (e.kind === "spark" || e.kind === "ring") {
        c.strokeStyle = e.color;
        c.lineWidth = 3 * s;
        c.beginPath();
        c.arc(x, y, (10 + k * 50) * s * e.size, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = "#fff";
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785 + e.x,
            r = (8 + k * 60) * s * e.size;
          c.fillRect(x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 4 * s, 4 * s);
        }
      } else if (e.kind === "block") {
        c.strokeStyle = e.color;
        c.lineWidth = 4 * s;
        c.beginPath();
        c.arc(x, y, (24 + k * 20) * s, -1.2, 1.2);
        c.stroke();
        c.beginPath();
        c.arc(x, y, (24 + k * 20) * s, Math.PI - 1.2, Math.PI + 1.2);
        c.stroke();
      } else {
        c.fillStyle = e.color;
        c.beginPath();
        c.ellipse(x, y, (20 + k * 50) * s, (4 + k * 6) * s, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  // ---------- Fighters ----------
  private drawFighter(c: CanvasRenderingContext2D, f: Fighter, t: number) {
    const s = this.s,
      x = this.sx(f.x),
      y = this.gy - f.y * s;
    const power = f.def.build === "power";
    const col = f.def.colors;
    // Shadow
    c.fillStyle = "rgba(0,0,0,0.5)";
    c.beginPath();
    c.ellipse(x, this.gy + 4 * s, (40 - Math.min(30, f.y * 0.1)) * s, 8 * s, 0, 0, Math.PI * 2);
    c.fill();

    const P = this.pose(f, t);
    c.save();
    c.translate(x, y);
    c.scale(f.facing * s * (power ? 1.12 : 1), s * (power ? 1.08 : 1));
    if (f.state === "ko") {
      const k = Math.min(1, f.t * 3);
      c.rotate(-k * 1.45);
    }
    const white = f.flash > 0.4;
    const L = (v: V): V => [v[0], -v[1]];
    const limb = (
      from: V,
      a1: number,
      l1: number,
      a2: number,
      l2: number,
      w: number,
      color: string,
      endColor?: string,
    ) => {
      const k: V = [from[0] + Math.cos(a1) * l1, from[1] + Math.sin(a1) * l1];
      const e: V = [k[0] + Math.cos(a2) * l2, k[1] + Math.sin(a2) * l2];
      c.strokeStyle = white ? "#fff" : color;
      c.lineWidth = w;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(...L(from));
      c.lineTo(...L(k));
      c.lineTo(...L(e));
      c.stroke();
      if (endColor) {
        c.fillStyle = white ? "#fff" : endColor;
        c.beginPath();
        c.arc(...L(e), w * 0.6, 0, Math.PI * 2);
        c.fill();
      }
      return e;
    };
    const hip: V = [0, P.hip];
    const sh: V = [Math.sin(P.lean) * 50, P.hip + Math.cos(P.lean) * 50];
    const head: V = [sh[0] + Math.sin(P.lean) * 20, sh[1] + Math.cos(P.lean) * 20];
    const tw = power ? 30 : 22;
    const pants = power ? "#2a0d08" : col.dark;
    const skin = col.skin;

    // Back limbs
    limb(hip, P.legB[0], 40, P.legB[1], 40, power ? 15 : 12, shade(pants), "#140a08");
    limb(
      sh,
      P.armB[0],
      26,
      P.armB[1],
      24,
      power ? 13 : 10,
      shade(power ? skin : col.dark),
      shade(skin),
    );

    // Kito scarf (behind torso)
    if (!power) {
      c.strokeStyle = white ? "#fff" : col.primary;
      c.lineWidth = 6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(...L([sh[0], sh[1] + 4]));
      const wave = Math.sin(t * 8) * 8;
      c.bezierCurveTo(
        ...L([sh[0] - 25, sh[1] + 10 + wave]),
        ...L([sh[0] - 45, sh[1] - 5 - wave]),
        ...L([sh[0] - 65, sh[1] + wave]),
      );
      c.stroke();
    }
    // Raku dreadlocks (behind head)
    if (power) {
      c.strokeStyle = white ? "#fff" : "#1a0e08";
      c.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const sway = Math.sin(t * 4 + i) * 4;
        c.beginPath();
        c.moveTo(...L([head[0] - 4 - i * 2, head[1] + 6]));
        c.quadraticCurveTo(
          ...L([head[0] - 14 - i * 3 + sway, head[1] - 10]),
          ...L([head[0] - 12 - i * 4 + sway, head[1] - 34 + i * 2]),
        );
        c.stroke();
        c.fillStyle = col.secondary;
        c.beginPath();
        c.arc(...L([head[0] - 12 - i * 4 + sway, head[1] - 34 + i * 2]), 2, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Torso
    c.strokeStyle = white ? "#fff" : power ? col.dark : col.dark;
    c.lineWidth = tw;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(...L(hip));
    c.lineTo(...L(sh));
    c.stroke();
    if (power) {
      // Bare chest + armor plate and belt
      c.strokeStyle = white ? "#fff" : skin;
      c.lineWidth = tw - 10;
      c.beginPath();
      c.moveTo(...L([hip[0] + Math.sin(P.lean) * 14, hip[1] + 14]));
      c.lineTo(...L([sh[0], sh[1] - 4]));
      c.stroke();
      c.fillStyle = white ? "#fff" : col.primary;
      c.beginPath();
      c.arc(...L([sh[0] - 6, sh[1] - 2]), 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = col.secondary;
      c.fillRect(hip[0] - 16, -(hip[1] + 6), 32, 7);
    } else {
      c.strokeStyle = white ? "#fff" : col.secondary;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(...L([hip[0] - 6, hip[1] + 4]));
      c.lineTo(...L([sh[0] + 8, sh[1] - 6]));
      c.stroke();
      c.fillStyle = col.primary;
      c.fillRect(hip[0] - 12, -(hip[1] + 5), 24, 6);
    }
    // Head
    c.fillStyle = white ? "#fff" : power ? skin : col.secondary;
    c.beginPath();
    c.arc(...L(head), power ? 15 : 13, 0, Math.PI * 2);
    c.fill();
    if (power) {
      c.fillStyle = "#ffd25a";
      c.beginPath();
      const hx = head[0],
        hy = -(head[1] + 10);
      c.moveTo(hx - 13, hy);
      c.lineTo(hx - 10, hy - 12);
      c.lineTo(hx - 4, hy - 4);
      c.lineTo(hx + 1, hy - 15);
      c.lineTo(hx + 6, hy - 4);
      c.lineTo(hx + 12, hy - 11);
      c.lineTo(hx + 14, hy);
      c.fill();
      c.fillStyle = "#ffb020";
      c.fillRect(head[0] + 4, -(head[1] + 3), 8, 3);
      c.fillStyle = "#1a0e08";
      c.fillRect(head[0] - 2, -(head[1] - 9), 14, 4); // beard
    } else {
      c.fillStyle = col.primary;
      c.beginPath();
      c.moveTo(head[0] - 2, -(head[1] + 4));
      c.lineTo(head[0] + 14, -(head[1] + 2));
      c.lineTo(head[0] + 13, -(head[1] - 3));
      c.lineTo(head[0] - 2, -(head[1] - 1));
      c.fill();
      c.fillStyle = "#e9f8ff";
      c.fillRect(head[0] + 6, -(head[1] + 2), 6, 2);
      c.strokeStyle = col.primary;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(head[0] - 6, -(head[1] + 12));
      c.lineTo(head[0] - 2, -(head[1] + 5));
      c.lineTo(head[0] - 8, -(head[1] + 2));
      c.stroke();
    }
    // Front limbs
    limb(hip, P.legF[0], 40, P.legF[1], 40, power ? 15 : 12, pants, "#1a0f0a");
    const fist = limb(
      sh,
      P.armF[0],
      26,
      P.armF[1],
      24,
      power ? 13 : 10,
      power ? skin : col.dark,
      skin,
    );
    // Elemental fist glow
    const charged = f.state === "attack" || f.meter >= ULT_COST;
    if (charged) {
      const r = (f.state === "attack" ? 16 : 9) + Math.sin(t * 20) * 3;
      const g = c.createRadialGradient(...L(fist), 0, ...L(fist), r);
      g.addColorStop(0, "rgba(255,255,255,0.9)");
      g.addColorStop(0.4, col.glow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(...L(fist), r, 0, Math.PI * 2);
      c.fill();
    }
    if (f.atkKind === "ultimate" && !power) {
      c.strokeStyle = col.glow;
      c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-60, -(40 + i * 40));
        for (let k = 1; k <= 5; k++)
          c.lineTo(-60 - k * 18, -(40 + i * 40 + (Math.random() - 0.5) * 24));
        c.stroke();
      }
    }
    c.restore();
  }

  private pose(f: Fighter, t: number) {
    const D = -Math.PI / 2;
    type Pair = [number, number];
    const P: { hip: number; lean: number; armF: Pair; armB: Pair; legF: Pair; legB: Pair } = {
      hip: 76,
      lean: 0.08,
      armF: [-0.5, 1.0],
      armB: [-0.8, 0.7],
      legF: [D + 0.3, D + 0.1],
      legB: [D - 0.3, D - 0.4],
    };
    const bob = Math.sin(t * 5 + f.side) * 2;
    switch (f.state) {
      case "idle":
        P.hip += bob;
        P.armF[1] += bob * 0.03;
        break;
      case "walk": {
        const w = Math.sin(f.t * 12);
        P.legF = [D + w * 0.45, D + w * 0.45 - 0.2];
        P.legB = [D - w * 0.45, D - w * 0.45 - 0.2];
        P.hip += Math.abs(w) * 2;
        break;
      }
      case "crouch":
        P.hip = 46;
        P.lean = 0.35;
        P.legF = [-0.3, D - 0.6];
        P.legB = [D - 0.9, D + 0.3];
        break;
      case "jump":
        P.legF = [-0.5, D - 0.4];
        P.legB = [D - 0.2, -2.6];
        P.armF = [0.4, 1.2];
        break;
      case "block":
        P.lean = -0.05;
        P.armF = [-0.1, 1.55];
        P.armB = [-0.3, 1.45];
        break;
      case "hitstun":
      case "blockstun":
        P.lean = f.state === "hitstun" ? -0.4 : -0.12;
        P.armF = [-2.2, -2.5];
        P.armB = [-2.6, -2.8];
        if (f.state === "blockstun") {
          P.armF = [-0.1, 1.55];
          P.armB = [-0.3, 1.45];
        }
        break;
      case "ko":
        P.lean = -0.3;
        P.armF = [-2.6, -2.9];
        P.armB = [2.6, 2.4];
        break;
      case "win":
        P.armF = [1.3, 1.5];
        P.armB = [-1.6, -1.3];
        P.hip += bob;
        break;
      case "attack": {
        const a = f.atk!;
        const p =
          f.atkT < a.startup
            ? -(1 - f.atkT / a.startup)
            : f.atkT < a.startup + a.active
              ? 1
              : Math.max(0, 1 - (f.atkT - a.startup - a.active) / a.recovery);
        const ext = Math.max(0, p),
          wind = Math.max(0, -p);
        const power = f.def.build === "power";
        if (f.atkKind === "light") {
          P.armF = [-0.5 + ext * 0.55 - wind * 0.4, 1.0 - ext * 1.0];
          P.lean = 0.08 + ext * 0.15;
        } else if (f.atkKind === "heavy") {
          if (power) {
            P.armF = [1.4 - ext * 1.8 + wind * 0.3, 1.6 - ext * 2.0];
            P.armB = [1.2 - ext * 1.5, 1.4 - ext * 1.8];
            P.lean = -0.1 + ext * 0.4;
          } else {
            P.legF = [D + 0.3 + ext * 1.75, D + 0.1 + ext * 1.65];
            P.lean = -0.1 - ext * 0.2;
            P.armB = [-1.6, -1.2];
          }
        } else if (f.atkKind === "special") {
          P.armF = [-0.1 + ext * 0.1 - wind, 0.1 * (1 - ext)];
          P.armB = [-0.2 + ext * 0.1 - wind, 0.2 * (1 - ext)];
          P.lean = 0.2 * ext;
        } else {
          if (power) {
            P.armF = [1.4, 1.6];
            P.armB = [1.7, 1.9];
            P.lean = -0.15;
            P.hip -= ext * 10;
          } else {
            P.lean = 0.6;
            P.armF = [0, 0];
            P.armB = [-2.8, -2.9];
            P.legB = [D - 0.9, D - 1.2];
          }
        }
        break;
      }
    }
    return P;
  }

  // ---------- HUD ----------
  private drawHud(c: CanvasRenderingContext2D, m: Match, t: number) {
    const W = this.W;
    const u = Math.max(0.6, Math.min(1.3, W / 1000));
    const pad = 14 * u,
      top = 14 * u;
    const bw = Math.min(W * 0.38, 440),
      bh = 18 * u;
    const cx = W / 2;
    m.fighters.forEach((f, i) => {
      const left = i === 0;
      const x0 = left ? cx - 44 * u - bw : cx + 44 * u;
      const ratio = f.hp / f.def.maxHp,
        trail = f.hpTrail / f.def.maxHp;
      // frame
      c.fillStyle = "#120a0a";
      c.strokeStyle = "#c98a3a";
      c.lineWidth = 2;
      skew(c, x0 - 4, top - 4, bw + 8, bh + 8, left ? 1 : -1);
      c.fill();
      c.stroke();
      // trail
      c.fillStyle = "#ffeec2";
      const tw = bw * trail;
      skew(c, left ? x0 + bw - tw : x0, top, tw, bh, left ? 1 : -1);
      c.fill();
      const hw = bw * ratio;
      const g = c.createLinearGradient(0, top, 0, top + bh);
      const low = ratio < 0.3;
      g.addColorStop(0, low ? "#ff6a4a" : i === 0 ? "#7fd4ff" : "#ffb04a");
      g.addColorStop(1, low ? "#b81a0a" : i === 0 ? "#1f6fd1" : "#d4430e");
      c.fillStyle = g;
      skew(c, left ? x0 + bw - hw : x0, top, hw, bh, left ? 1 : -1);
      c.fill();
      // name + title
      c.font = `700 ${15 * u}px Cinzel, Georgia, serif`;
      c.textBaseline = "top";
      c.textAlign = left ? "left" : "right";
      c.fillStyle = "#fff2d6";
      const nx = left ? x0 : x0 + bw;
      c.fillText(f.def.name, nx, top + bh + 8 * u);
      // round pips
      for (let k = 0; k < ROUNDS_TO_WIN; k++) {
        const px = left ? x0 + bw - 10 * u - k * 20 * u : x0 + 10 * u + k * 20 * u;
        c.beginPath();
        c.arc(px, top + bh + 16 * u, 6 * u, 0, Math.PI * 2);
        c.fillStyle = k < m.wins[i]! ? "#ffcf5a" : "#2a1a14";
        c.fill();
        c.strokeStyle = "#c98a3a";
        c.lineWidth = 1.5;
        c.stroke();
      }
      // meter
      const my = top + bh + 32 * u,
        mw = bw * 0.62,
        mh = 8 * u;
      const mx = left ? x0 : x0 + bw - mw;
      c.fillStyle = "#120a0a";
      c.fillRect(mx, my, mw, mh);
      const full = f.meter >= ULT_COST;
      c.fillStyle = full
        ? Math.sin(t * 10) > 0
          ? "#ffffff"
          : f.def.colors.glow
        : f.def.colors.primary;
      const fw = mw * (f.meter / ULT_COST);
      c.fillRect(left ? mx : mx + mw - fw, my, fw, mh);
      c.strokeStyle = "#6a4a2a";
      c.lineWidth = 1;
      c.strokeRect(mx, my, mw, mh);
      c.font = `700 ${10 * u}px Rajdhani, sans-serif`;
      c.fillStyle = full ? "#fff" : "#b9a08a";
      c.textAlign = left ? "left" : "right";
      c.fillText(full ? "ULTIMATE READY" : "ULT", left ? mx + mw + 6 * u : mx - 6 * u, my - 1 * u);
    });
    // Timer plate
    const r = 32 * u;
    c.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      c.lineTo(cx + Math.cos(a) * r, top + bh / 2 + 6 * u + Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = "#1a0d0b";
    c.fill();
    c.strokeStyle = "#e0a24a";
    c.lineWidth = 2.5;
    c.stroke();
    c.font = `900 ${28 * u}px Cinzel, Georgia, serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = m.timer < 10 ? "#ff6a3a" : "#ffe4b0";
    c.fillText(String(Math.ceil(m.timer)), cx, top + bh / 2 + 7 * u);
    if (this.touchMode && this.H > this.W) {
      c.font = `600 ${12}px Rajdhani, sans-serif`;
      c.fillStyle = "#ffcf9a";
      c.fillText("Rotate to landscape for the best view", cx, this.gy + 70 * this.s + 20);
    }
  }
}

function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) =>
    Math.round(v * 0.6)
      .toString(16)
      .padStart(2, "0");
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

function skew(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dir: number,
) {
  const k = h * 0.5;
  c.beginPath();
  if (dir === 1) {
    c.moveTo(x + k, y);
    c.lineTo(x + w, y);
    c.lineTo(x + w, y + h);
    c.lineTo(x, y + h);
  } else {
    c.moveTo(x, y);
    c.lineTo(x + w - k, y);
    c.lineTo(x + w, y + h);
    c.lineTo(x, y + h);
  }
  c.closePath();
}
