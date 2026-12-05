// Canvas 2D renderer for arenas (volcanic inline, others in arenas.ts), fighters, effects and HUD.
import { drawArenaBg, drawArenaFx } from "./arenas";
import { ULT_COST, type BiomeId, type FighterDef } from "./data";
import { ROUNDS_TO_WIN, WORLD_W, type Fighter, type Match, type Projectile } from "./sim";

interface Ember {
  x: number;
  y: number;
  v: number;
  r: number;
  p: number;
}
export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private bg: HTMLCanvasElement;
  private spriteCanvas: HTMLCanvasElement;
  private spriteCtx: CanvasRenderingContext2D | null;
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
    this.spriteCanvas = document.createElement("canvas");
    this.spriteCanvas.width = 64;
    this.spriteCanvas.height = 96;
    this.spriteCtx = this.spriteCanvas.getContext("2d");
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
    for (const p of m.projectiles)
      if (p.def.kind === "pillar") this.drawProjectile(c, p, t, m.fighters[p.owner].def.colors);
    const order = [...m.fighters].sort(
      (a, b) => (a.state === "attack" ? 1 : 0) - (b.state === "attack" ? 1 : 0),
    );
    for (const f of order) this.drawFighter(c, f, t);
    for (const p of m.projectiles)
      if (p.def.kind !== "pillar") this.drawProjectile(c, p, t, m.fighters[p.owner].def.colors);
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

  private drawProjectile(
    c: CanvasRenderingContext2D,
    p: Projectile,
    t: number,
    colors: FighterDef["colors"],
  ) {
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
    } else if (p.def.kind === "arrow") {
      c.save();
      c.translate(x, base - (p.def.h * s) / 2);
      c.rotate(Math.atan2(-p.vy, p.vx));
      const w = Math.max(20, p.def.w * s);
      c.fillStyle = "#60402a";
      c.fillRect(-w / 2, -Math.max(1, s), w * 0.78, Math.max(2, 2 * s));
      c.fillStyle = colors.secondary;
      c.fillRect(w * 0.25, -Math.max(2, 2 * s), Math.max(5, 6 * s), Math.max(4, 4 * s));
      c.fillStyle = colors.glow;
      c.beginPath();
      c.moveTo(w / 2, 0);
      c.lineTo(w * 0.28, -Math.max(4, 5 * s));
      c.lineTo(w * 0.3, Math.max(4, 5 * s));
      c.closePath();
      c.fill();
      c.restore();
    } else if (p.def.kind === "ice") {
      const cy = base - (p.def.h * s) / 2;
      c.save();
      c.translate(x, cy);
      c.rotate(Math.atan2(-p.vy, p.vx));
      c.fillStyle = colors.dark;
      c.beginPath();
      c.moveTo(-p.def.w * s * 0.42, 0);
      c.lineTo(-p.def.w * s * 0.08, -p.def.h * s * 0.55);
      c.lineTo(p.def.w * s * 0.5, 0);
      c.lineTo(-p.def.w * s * 0.08, p.def.h * s * 0.55);
      c.closePath();
      c.fill();
      c.fillStyle = colors.glow;
      c.beginPath();
      c.moveTo(-p.def.w * s * 0.32, 0);
      c.lineTo(-p.def.w * s * 0.04, -p.def.h * s * 0.36);
      c.lineTo(p.def.w * s * 0.35, 0);
      c.lineTo(-p.def.w * s * 0.04, p.def.h * s * 0.22);
      c.closePath();
      c.fill();
      c.restore();
    } else if (p.def.kind === "vine") {
      const cy = base - (p.def.h * s) / 2;
      c.save();
      c.translate(x, cy);
      c.rotate(Math.atan2(-p.vy, p.vx));
      c.strokeStyle = colors.dark;
      c.lineWidth = Math.max(3, 5 * s);
      c.beginPath();
      c.moveTo(-p.def.w * s * 0.5, 0);
      c.lineTo(-p.def.w * s * 0.18, -3 * s);
      c.lineTo(p.def.w * s * 0.08, 3 * s);
      c.lineTo(p.def.w * s * 0.5, 0);
      c.stroke();
      c.fillStyle = colors.glow;
      for (const leaf of [-1, 1]) {
        c.fillRect(-p.def.w * s * 0.2, leaf * 5 * s, 9 * s, 5 * s);
        c.fillRect(p.def.w * s * 0.2, -leaf * 5 * s, 8 * s, 5 * s);
      }
      c.restore();
    } else if (p.def.kind === "pulse") {
      const cy = base - (p.def.h * s) / 2;
      c.save();
      c.translate(x, cy);
      c.rotate(t * 7 * Math.sign(p.vx || 1));
      c.fillStyle = colors.dark;
      c.beginPath();
      c.moveTo(0, -p.def.h * s * 0.8);
      c.lineTo(p.def.w * s * 0.42, 0);
      c.lineTo(0, p.def.h * s * 0.8);
      c.lineTo(-p.def.w * s * 0.42, 0);
      c.closePath();
      c.fill();
      c.fillStyle = colors.glow;
      c.fillRect(-3 * s, -p.def.h * s * 0.42, 6 * s, p.def.h * s * 0.84);
      c.fillRect(-p.def.w * s * 0.24, -2 * s, p.def.w * s * 0.48, 4 * s);
      c.restore();
    } else if (p.def.kind === "shadow") {
      const cy = base - (p.def.h * s) / 2;
      c.save();
      c.translate(x, cy);
      c.scale(Math.sign(p.vx || 1), 1);
      c.fillStyle = colors.dark;
      c.beginPath();
      c.moveTo(-p.def.w * s * 0.48, 5 * s);
      c.lineTo(-p.def.w * s * 0.12, -p.def.h * s * 0.58);
      c.lineTo(p.def.w * s * 0.5, -p.def.h * s * 0.3);
      c.lineTo(p.def.w * s * 0.18, 0);
      c.lineTo(p.def.w * s * 0.44, p.def.h * s * 0.4);
      c.lineTo(-p.def.w * s * 0.18, p.def.h * s * 0.52);
      c.closePath();
      c.fill();
      c.fillStyle = colors.glow;
      c.fillRect(-p.def.w * s * 0.24, -2 * s, p.def.w * s * 0.55, 3 * s);
      c.restore();
    } else if (p.def.kind === "ghost") {
      this.drawGhost(c, x, base - (p.def.h * s) / 2, p.def.w * s, p.def.h * s, colors.glow, t, p.age);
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
    // Shadow
    c.fillStyle = "rgba(0,0,0,0.5)";
    c.beginPath();
    c.ellipse(x, this.gy + 4 * s, (40 - Math.min(30, f.y * 0.1)) * s, 8 * s, 0, 0, Math.PI * 2);
    c.fill();
    const sprite = this.spriteCtx;
    if (!sprite) return;
    this.paintFighterSprite(sprite, f, t);
    c.save();
    c.translate(x, y);
    c.scale(f.facing * s * 1.9, s * 1.9);
    if (f.state === "ko") {
      const k = Math.min(1, f.t * 3);
      c.rotate(-k * 0.9);
    }
    c.imageSmoothingEnabled = false;
    c.drawImage(this.spriteCanvas, -32, -96, 64, 96);
    c.restore();
  }

  private paintFighterSprite(p: CanvasRenderingContext2D, f: Fighter, t: number) {
    const { colors: col, id } = f.def;
    const flash = f.flash > 0.35;
    const fill = (color: string) => (flash ? "#fff8df" : color);
    const rect = (x: number, y: number, w: number, h: number, color: string) => {
      p.fillStyle = fill(color);
      p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const polygon = (points: [number, number][], color: string) => {
      p.fillStyle = fill(color);
      p.beginPath();
      p.moveTo(points[0]?.[0] ?? 0, points[0]?.[1] ?? 0);
      for (const [px, py] of points.slice(1)) p.lineTo(px, py);
      p.closePath();
      p.fill();
    };
    const crouching = f.state === "crouch";
    const walking = f.state === "walk";
    const jumping = f.state === "jump";
    const step = walking ? Math.round(Math.sin(f.t * 12) * 3) : jumping ? -2 : 0;
    const bob = f.state === "idle" ? Math.round(Math.sin(t * 5 + f.side) * 1.5) : 0;
    const bodyY = (crouching ? 6 : 0) + bob;
    const attacking = f.state === "attack";
    const attackReach = attacking ? (f.atkT < (f.atk?.startup ?? 0) ? 1 : 7) : 0;
    const frontHandY = f.state === "block" || f.state === "blockstun" ? 40 : 47 + bodyY;

    p.clearRect(0, 0, 64, 96);
    p.imageSmoothingEnabled = false;

    // Trailing hood and tattered mantle give the whole roster a shared dark-fantasy silhouette.
    polygon([[17, 26 + bodyY], [29, 24 + bodyY], [24, 43 + bodyY], [19, 62 + bodyY], [11, 67 + bodyY], [14, 49 + bodyY], [9, 38 + bodyY]], col.dark);
    polygon([[15, 43 + bodyY], [22, 47 + bodyY], [16, 57 + bodyY], [12, 62 + bodyY]], col.primary);
    rect(17, 64 + bodyY, 8, 24, col.dark);
    rect(31 + step, 64 + bodyY, 9, 24, col.dark);
    rect(15, 84 + bodyY, 13, 7, col.secondary);
    rect(29 + step, 84 + bodyY, 14, 7, col.secondary);
    rect(14, 90 + bodyY, 16, 3, col.dark);
    rect(28 + step, 90 + bodyY, 17, 3, col.dark);
    rect(19, 69 + bodyY, 7, 4, col.primary);
    rect(33 + step, 69 + bodyY, 6, 4, col.primary);

    // Back gear and shoulder plates are shaded in stepped blocks, not smooth vector strokes.
    rect(13, 35 + bodyY, 12, 9, col.dark);
    rect(14, 35 + bodyY, 8, 3, col.secondary);
    polygon([[20, 31 + bodyY], [37, 29 + bodyY], [45, 37 + bodyY], [41, 58 + bodyY], [23, 63 + bodyY], [17, 53 + bodyY]], col.dark);
    polygon([[23, 33 + bodyY], [37, 32 + bodyY], [41, 39 + bodyY], [37, 56 + bodyY], [24, 59 + bodyY], [20, 51 + bodyY]], col.primary);
    rect(24, 37 + bodyY, 13, 3, col.secondary);
    rect(22, 43 + bodyY, 17, 3, col.dark);
    rect(24, 49 + bodyY, 13, 3, col.secondary);
    rect(23, 57 + bodyY, 18, 5, col.dark);
    rect(22, 60 + bodyY, 20, 4, col.secondary);
    rect(27, 60 + bodyY, 4, 4, col.primary);
    rect(37, 61 + bodyY, 3, 4, col.glow);

    // A compact arm pose shifts on attack, guard, and recovery frames.
    rect(37, 36 + bodyY, 9, 8, col.dark);
    rect(40, 39 + bodyY, 8 + attackReach, 7, col.primary);
    rect(43 + attackReach, frontHandY, 10, 8, col.dark);
    rect(46 + attackReach, frontHandY + 1, 8, 5, col.secondary);
    rect(35, 43 + bodyY, 6, 8, col.secondary);
    rect(34, 50 + bodyY, 7, 5, col.primary);

    // Every fighter keeps a signature headpiece, face treatment, and weapon or elemental mark.
    if (id === "kito") {
      polygon([[16, 26 + bodyY], [12, 17 + bodyY], [17, 8 + bodyY], [30, 4 + bodyY], [42, 10 + bodyY], [47, 21 + bodyY], [40, 30 + bodyY]], col.primary);
      polygon([[22, 16 + bodyY], [36, 15 + bodyY], [42, 21 + bodyY], [37, 28 + bodyY], [23, 27 + bodyY]], col.dark);
      rect(28, 20 + bodyY, 10, 3, col.glow);
      rect(29, 21 + bodyY, 5, 2, col.secondary);
      polygon([[19, 30 + bodyY], [8, 35 + bodyY], [1, 34 + bodyY], [9, 42 + bodyY], [17, 40 + bodyY], [12, 48 + bodyY], [22, 43 + bodyY]], col.secondary);
      polygon([[40, 39 + bodyY], [47, 37 + bodyY], [54, 41 + bodyY], [47, 44 + bodyY]], col.glow);
      if (attacking || f.meter >= ULT_COST) {
        rect(53 + attackReach, frontHandY - 5, 3, 3, col.glow);
        rect(57 + attackReach, frontHandY - 1, 3, 3, col.secondary);
      }
    } else if (id === "raku") {
      for (let i = 0; i < 5; i++) {
        const sway = Math.round(Math.sin(t * 4 + i) * 1.5);
        rect(17 - i * 2 + sway, 19 + i % 2, 4, 17 + (i % 3) * 2, col.dark);
        rect(17 - i * 2 + sway, 32 + (i % 3) * 2, 4, 3, col.secondary);
      }
      polygon([[18, 17 + bodyY], [20, 8 + bodyY], [25, 13 + bodyY], [30, 2 + bodyY], [34, 12 + bodyY], [42, 7 + bodyY], [44, 18 + bodyY]], col.secondary);
      rect(21, 14 + bodyY, 20, 15, col.skin);
      rect(21, 16 + bodyY, 20, 4, col.dark);
      rect(24, 21 + bodyY, 4, 2, col.glow);
      rect(35, 21 + bodyY, 4, 2, col.glow);
      rect(27, 26 + bodyY, 12, 5, col.dark);
      rect(20, 36 + bodyY, 6, 8, col.secondary);
      if (attacking) {
        rect(51 + attackReach, frontHandY - 3, 5, 4, col.glow);
        rect(55 + attackReach, frontHandY - 7, 3, 4, col.primary);
      }
    } else if (id === "vexa") {
      polygon([[15, 25 + bodyY], [16, 15 + bodyY], [22, 9 + bodyY], [37, 7 + bodyY], [45, 15 + bodyY], [42, 28 + bodyY]], col.primary);
      polygon([[20, 17 + bodyY], [37, 16 + bodyY], [41, 23 + bodyY], [36, 29 + bodyY], [22, 28 + bodyY]], col.dark);
      polygon([[17, 16 + bodyY], [22, 5 + bodyY], [27, 13 + bodyY], [31, 1 + bodyY], [35, 13 + bodyY], [42, 6 + bodyY], [45, 17 + bodyY]], col.secondary);
      rect(25, 21 + bodyY, 5, 2, col.glow);
      rect(35, 21 + bodyY, 5, 2, col.glow);
      rect(41, 34 + bodyY, 6, 4, col.secondary);
      rect(48, 31 + bodyY, 4, 5, col.glow);
      if (attacking || f.meter >= ULT_COST) polygon([[52 + attackReach, 40], [57 + attackReach, 32], [61 + attackReach, 40], [57 + attackReach, 46]], col.glow);
    } else if (id === "thorn") {
      // Thorn's hood, shadowed face, leather layers, quiver, and tall recurve bow.
      rect(10, 31 + bodyY, 8, 16, col.dark);
      rect(11, 33 + bodyY, 4, 11, col.secondary);
      rect(13, 39 + bodyY, 3, 5, col.glow);
      polygon([[14, 27 + bodyY], [11, 17 + bodyY], [16, 8 + bodyY], [27, 4 + bodyY], [40, 9 + bodyY], [48, 21 + bodyY], [41, 30 + bodyY]], col.primary);
      polygon([[21, 17 + bodyY], [37, 15 + bodyY], [43, 22 + bodyY], [37, 29 + bodyY], [23, 28 + bodyY]], col.dark);
      rect(29, 21 + bodyY, 4, 2, col.glow);
      polygon([[22, 33 + bodyY], [36, 32 + bodyY], [41, 41 + bodyY], [37, 57 + bodyY], [24, 59 + bodyY], [19, 48 + bodyY]], col.skin);
      rect(23, 39 + bodyY, 16, 4, col.dark);
      rect(22, 47 + bodyY, 17, 4, col.primary);
      rect(24, 52 + bodyY, 13, 3, col.secondary);
      // Bow limbs use stepped segments to stay crisp at match scale.
      polygon([[52, 23], [57, 28], [59, 39], [56, 49], [59, 61], [54, 67], [55, 55], [57, 43], [56, 32]], col.secondary);
      rect(54, 29, 2, 4, col.glow);
      rect(54, 57, 2, 4, col.glow);
      rect(42, 45, 12, 2, col.dark);
      if (attacking) {
        rect(43, 44, 14 + attackReach, 2, col.secondary);
        polygon([[60 + attackReach, 41], [64 + attackReach, 45], [60 + attackReach, 49]], col.glow);
      }
    } else if (id === "z3ro") {
      polygon([[16, 27 + bodyY], [14, 16 + bodyY], [21, 7 + bodyY], [38, 6 + bodyY], [46, 15 + bodyY], [43, 28 + bodyY]], col.dark);
      rect(21, 16 + bodyY, 22, 8, col.glow);
      rect(23, 18 + bodyY, 17, 3, col.secondary);
      rect(25, 25 + bodyY, 14, 4, col.primary);
      rect(19, 33 + bodyY, 8, 11, col.secondary);
      rect(23, 36 + bodyY, 4, 5, col.glow);
      polygon([[44, 40 + bodyY], [58, 34 + bodyY], [61, 37 + bodyY], [49, 45 + bodyY]], col.secondary);
      rect(50, 36 + bodyY, 11, 2, col.glow);
      if (attacking || f.meter >= ULT_COST) rect(56 + attackReach, 33 + bodyY, 6, 3, col.glow);
    } else if (id === "nyx") {
      polygon([[14, 28 + bodyY], [10, 18 + bodyY], [17, 8 + bodyY], [29, 3 + bodyY], [43, 8 + bodyY], [49, 19 + bodyY], [43, 31 + bodyY]], col.primary);
      polygon([[21, 16 + bodyY], [36, 14 + bodyY], [43, 22 + bodyY], [38, 29 + bodyY], [22, 27 + bodyY]], col.dark);
      rect(27, 20 + bodyY, 5, 2, col.glow);
      rect(36, 20 + bodyY, 5, 2, col.glow);
      polygon([[47, 17], [50, 10], [53, 17], [57, 20], [53, 23], [50, 32], [47, 23], [43, 20]], col.secondary);
      rect(48, 25, 3, 35, col.dark);
      if (attacking || f.meter >= ULT_COST) polygon([[46, 12], [53, 5], [62, 9], [58, 17], [52, 20]], col.glow);
    } else {
      // Skull Face: exposed bone, rib cage, dark wrappings, and cold underworld flame.
      polygon([[17, 27 + bodyY], [15, 18 + bodyY], [20, 8 + bodyY], [34, 5 + bodyY], [43, 11 + bodyY], [44, 24 + bodyY], [38, 31 + bodyY], [23, 30 + bodyY]], col.secondary);
      polygon([[19, 11 + bodyY], [23, 7 + bodyY], [27, 9 + bodyY], [30, 5 + bodyY], [34, 9 + bodyY], [39, 8 + bodyY], [44, 14 + bodyY], [41, 20 + bodyY], [36, 17 + bodyY], [30, 20 + bodyY], [22, 18 + bodyY]], col.skin);
      rect(22, 17 + bodyY, 7, 6, col.dark);
      rect(35, 17 + bodyY, 6, 6, col.dark);
      rect(24, 18 + bodyY, 3, 2, col.glow);
      rect(37, 18 + bodyY, 2, 2, col.glow);
      rect(29, 22 + bodyY, 7, 4, col.dark);
      rect(27, 26 + bodyY, 13, 3, col.secondary);
      rect(29, 26 + bodyY, 2, 3, col.dark);
      rect(34, 26 + bodyY, 2, 3, col.dark);
      rect(24, 37 + bodyY, 15, 4, col.secondary);
      rect(25, 43 + bodyY, 13, 3, col.skin);
      rect(24, 48 + bodyY, 15, 3, col.secondary);
      rect(26, 53 + bodyY, 12, 3, col.skin);
      rect(29, 37 + bodyY, 4, 21, col.dark);
      rect(20, 36 + bodyY, 4, 20, col.skin);
      rect(39, 37 + bodyY, 4, 20, col.skin);
      polygon([[19, 12 + bodyY], [19, 4 + bodyY], [23, 9 + bodyY], [25, 0 + bodyY], [29, 8 + bodyY], [32, -3 + bodyY], [35, 8 + bodyY], [41, 2 + bodyY], [40, 11 + bodyY]], col.glow);
      rect(14, 13 + bodyY, 3, 5, col.glow);
      rect(42, 9 + bodyY, 3, 5, col.secondary);
      rect(52 + attackReach, frontHandY - 4, 4, 4, col.glow);
      rect(55 + attackReach, frontHandY - 8, 3, 4, col.secondary);
      if (attacking || f.meter >= ULT_COST) {
        const flicker = Math.round(Math.sin(t * 18) * 2);
        rect(49 + flicker, 42, 3, 8, col.glow);
        rect(56 - flicker, 47, 3, 6, col.secondary);
      }
    }

    if (id !== "thorn" && id !== "nyx" && id !== "z3ro") {
      rect(20, 31 + bodyY, 5, 5, col.secondary);
      rect(37, 31 + bodyY, 5, 5, col.secondary);
    }
    if (f.state === "block" || f.state === "blockstun") {
      rect(49, 35 + bodyY, 6, 12, col.glow);
      rect(52, 32 + bodyY, 3, 4, col.secondary);
    }
    p.imageSmoothingEnabled = false;
  }

  private drawGhost(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    glow: string,
    t: number,
    age: number,
  ) {
    const bob = Math.sin(t * 9 + age * 12) * Math.max(1, h * 0.06);
    const width = Math.max(18, w * 0.72);
    const height = Math.max(22, h * 0.78);
    c.save();
    c.globalCompositeOperation = "lighter";
    const aura = c.createRadialGradient(x, y + bob, 0, x, y + bob, width * 1.15);
    aura.addColorStop(0, `${glow}aa`);
    aura.addColorStop(1, `${glow}00`);
    c.fillStyle = aura;
    c.fillRect(x - width * 1.2, y - height, width * 2.4, height * 2.2);
    c.fillStyle = glow;
    c.globalAlpha = 0.92;
    c.beginPath();
    c.moveTo(x - width * 0.42, y + bob + height * 0.48);
    c.lineTo(x - width * 0.48, y + bob - height * 0.08);
    c.lineTo(x - width * 0.32, y + bob - height * 0.36);
    c.lineTo(x, y + bob - height * 0.48);
    c.lineTo(x + width * 0.32, y + bob - height * 0.36);
    c.lineTo(x + width * 0.48, y + bob - height * 0.08);
    c.lineTo(x + width * 0.42, y + bob + height * 0.48);
    c.lineTo(x + width * 0.16, y + bob + height * 0.34);
    c.lineTo(x, y + bob + height * 0.5);
    c.lineTo(x - width * 0.16, y + bob + height * 0.34);
    c.closePath();
    c.fill();
    c.fillStyle = "#08141d";
    c.fillRect(x - width * 0.25, y + bob - height * 0.12, Math.max(2, width * 0.13), Math.max(3, height * 0.12));
    c.fillRect(x + width * 0.1, y + bob - height * 0.12, Math.max(2, width * 0.13), Math.max(3, height * 0.12));
    c.restore();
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
