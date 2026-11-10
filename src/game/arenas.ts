// Procedural Canvas 2D painters for non-volcanic arenas. Cosmetic only.
import type { BiomeId } from "./data";

export interface Geom {
  W: number;
  H: number;
  s: number;
  gy: number;
  sx: (x: number) => number;
}
type C = CanvasRenderingContext2D;

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function sky(c: C, g: Geom, stops: string[]) {
  const gr = c.createLinearGradient(0, 0, 0, g.gy);
  stops.forEach((col, i) => gr.addColorStop(i / (stops.length - 1), col));
  c.fillStyle = gr;
  c.fillRect(0, 0, g.W, g.H);
}

function platform(
  c: C,
  g: Geom,
  top: [string, string],
  face: [string, string],
  edge: string,
  lines: string,
) {
  const { s, gy, sx } = g;
  const back = gy - 32 * s,
    front = gy + 46 * s;
  const tg = c.createLinearGradient(0, back, 0, front);
  tg.addColorStop(0, top[0]);
  tg.addColorStop(1, top[1]);
  c.fillStyle = tg;
  c.beginPath();
  c.moveTo(sx(30), back);
  c.lineTo(sx(970), back);
  c.lineTo(sx(1010) + 40 * s, front);
  c.lineTo(sx(-10) - 40 * s, front);
  c.fill();
  c.strokeStyle = lines;
  c.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    c.beginPath();
    c.moveTo(sx(30 + t * 940), back);
    c.lineTo(sx(-10 + t * 1020) - 40 * s + t * 80 * s, front);
    c.stroke();
  }
  const fg = c.createLinearGradient(0, front, 0, front + 50 * s);
  fg.addColorStop(0, face[0]);
  fg.addColorStop(1, face[1]);
  c.fillStyle = fg;
  c.fillRect(sx(-10) - 40 * s, front, 1100 * s, 50 * s);
  c.strokeStyle = edge;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(sx(-10) - 40 * s, front);
  c.lineTo(sx(1010) + 40 * s, front);
  c.stroke();
}

function ridge(c: C, g: Geom, col: string, base: number, amp: number, n: number, seed: number) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, g.gy);
  for (let i = 0; i <= n; i++) c.lineTo((i / n) * g.W, g.gy - (base + rnd(i + seed) * amp) * g.s);
  c.lineTo(g.W, g.gy);
  c.fill();
}

// ---------- Frozen Wasteland ----------
function frozenBg(c: C, g: Geom) {
  const { W, s, gy } = g;
  sky(c, g, ["#030a1a", "#0b2244", "#3a6f9a"]);
  for (let i = 0; i < 80; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + rnd(i) * 0.6})`;
    c.fillRect(rnd(i + 9) * W, rnd(i + 3) * gy * 0.6, 1.5, 1.5);
  }
  ridge(c, g, "#6f93b8", 160, 150, 9, 1);
  ridge(c, g, "#3b5a7f", 90, 90, 14, 7);
  // Glacier fortress (symmetric)
  const cx = W / 2;
  c.fillStyle = "#1c3352";
  c.fillRect(cx - 220 * s, gy - 150 * s, 440 * s, 150 * s);
  for (const k of [-1, 1])
    for (const [dx, h] of [
      [180, 300],
      [90, 230],
    ] as const) {
      const x = cx + k * dx * s;
      c.fillStyle = "#24426a";
      c.fillRect(x - 28 * s, gy - h * s, 56 * s, h * s);
      c.fillStyle = "#cfe8ff";
      c.beginPath();
      c.moveTo(x - 34 * s, gy - h * s);
      c.lineTo(x, gy - (h + 80) * s);
      c.lineTo(x + 34 * s, gy - h * s);
      c.fill();
      c.fillStyle = "rgba(160,230,255,0.75)";
      c.fillRect(x - 5 * s, gy - (h - 40) * s, 10 * s, 22 * s);
    }
  c.fillStyle = "#e8f6ff";
  c.beginPath();
  c.moveTo(cx - 60 * s, gy - 150 * s);
  c.lineTo(cx, gy - 330 * s);
  c.lineTo(cx + 60 * s, gy - 150 * s);
  c.fill();
  // Ice spires at the edges
  for (const k of [0, 1]) {
    const x = k ? W - g.sx(90) : g.sx(90);
    const gr = c.createLinearGradient(x - 30 * s, 0, x + 30 * s, 0);
    gr.addColorStop(0, "#7fb6e0");
    gr.addColorStop(0.5, "#e6f7ff");
    gr.addColorStop(1, "#5a8ec0");
    c.fillStyle = gr;
    c.beginPath();
    c.moveTo(x - 34 * s, gy);
    c.lineTo(x - 6 * s, gy - 400 * s);
    c.lineTo(x + 34 * s, gy);
    c.fill();
  }
  platform(
    c,
    g,
    ["#b9dcf2", "#6d9cc4"],
    ["#4b78a3", "#1b3554"],
    "#bff0ff",
    "rgba(255,255,255,0.25)",
  );
}
function frozenFx(c: C, g: Geom, t: number) {
  const { W, H, s, gy } = g;
  // Aurora ribbons
  c.globalCompositeOperation = "lighter";
  for (let r = 0; r < 3; r++) {
    c.strokeStyle = ["rgba(80,255,190,0.18)", "rgba(110,170,255,0.16)", "rgba(200,120,255,0.12)"][
      r
    ]!;
    c.lineWidth = (30 - r * 6) * s;
    c.beginPath();
    for (let x = 0; x <= W; x += 24)
      c.lineTo(x, (60 + r * 30) * s + Math.sin(x * 0.006 + t * 0.4 + r) * 30 * s);
    c.stroke();
  }
  c.globalCompositeOperation = "source-over";
  // Frozen sea below
  const ly = gy + 96 * s;
  const lg = c.createLinearGradient(0, ly, 0, H);
  lg.addColorStop(0, "#9fd4f0");
  lg.addColorStop(1, "#0d2440");
  c.fillStyle = lg;
  c.fillRect(0, ly, W, H - ly);
  // Snow
  c.fillStyle = "#ffffff";
  for (let i = 0; i < 90; i++) {
    const sp = 0.04 + rnd(i) * 0.08;
    const y = ((rnd(i + 50) + t * sp) % 1) * H;
    const x = (((rnd(i + 20) * W + Math.sin(t * 0.8 + i) * 20 + t * 15) % W) + W) % W;
    const r = 1 + rnd(i + 70) * 2.2;
    c.globalAlpha = 0.5 + rnd(i + 4) * 0.5;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}

// ---------- Mystic Jungle ----------
function jungleBg(c: C, g: Geom) {
  const { W, s, gy } = g;
  sky(c, g, ["#04100a", "#0d2a1a", "#2c5a3a"]);
  ridge(c, g, "#123a24", 180, 120, 18, 3);
  // Stepped temple
  const cx = W / 2;
  for (let i = 0; i < 5; i++) {
    const w = (360 - i * 60) * s;
    c.fillStyle = i % 2 ? "#3c4a36" : "#34402f";
    c.fillRect(cx - w / 2, gy - (i + 1) * 50 * s, w, 50 * s);
  }
  c.fillStyle = "#0a120c";
  c.fillRect(cx - 22 * s, gy - 250 * s + 10 * s, 44 * s, 40 * s);
  c.fillStyle = "rgba(120,255,200,0.7)";
  c.beginPath();
  c.arc(cx, gy - 220 * s, 8 * s, 0, Math.PI * 2);
  c.fill();
  // Giant trees + vines
  for (const k of [0, 1]) {
    const x = k ? W - g.sx(80) : g.sx(80);
    c.fillStyle = "#1e140c";
    c.beginPath();
    c.moveTo(x - 70 * s, gy);
    c.quadraticCurveTo(x - 20 * s, gy - 200 * s, x - 35 * s, gy - 520 * s);
    c.lineTo(x + 35 * s, gy - 520 * s);
    c.quadraticCurveTo(x + 20 * s, gy - 200 * s, x + 70 * s, gy);
    c.fill();
    c.fillStyle = "#0f2e18";
    for (let j = 0; j < 6; j++) {
      c.beginPath();
      c.arc(
        x + (rnd(j + k * 9) - 0.5) * 260 * s,
        (rnd(j + 30) * 80 - 20) * s,
        (90 + rnd(j) * 60) * s,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
  c.strokeStyle = "#1f4a22";
  c.lineWidth = 3 * s;
  for (let i = 0; i < 9; i++) {
    const x = rnd(i + 11) * W;
    c.beginPath();
    c.moveTo(x, 0);
    c.quadraticCurveTo(
      x + 30 * s,
      (120 + rnd(i) * 120) * s,
      x - 10 * s,
      (160 + rnd(i + 2) * 180) * s,
    );
    c.stroke();
  }
  platform(
    c,
    g,
    ["#5c6b4a", "#2e3a26"],
    ["#232c1c", "#0c140c"],
    "#7dffb0",
    "rgba(160,255,160,0.08)",
  );
  // Moss tufts on front edge
  c.fillStyle = "#3f7a2e";
  for (let i = 0; i < 40; i++) {
    const x = g.sx(-30 + i * 27);
    c.beginPath();
    c.arc(x, gy + 46 * s, (5 + rnd(i) * 6) * s, Math.PI, 0);
    c.fill();
  }
}
function jungleFx(c: C, g: Geom, t: number) {
  const { W, H, s, gy } = g;
  const ly = gy + 96 * s;
  const lg = c.createLinearGradient(0, ly, 0, H);
  lg.addColorStop(0, "#1f4a3a");
  lg.addColorStop(1, "#04100a");
  c.fillStyle = lg;
  c.fillRect(0, ly, W, H - ly);
  // Glowing plants
  for (let i = 0; i < 10; i++) {
    const x = rnd(i + 40) * W,
      y = ly + 8 * s + rnd(i + 41) * 30 * s;
    const a = 0.4 + 0.3 * Math.sin(t * 2 + i);
    c.fillStyle = `rgba(90,255,200,${a})`;
    c.beginPath();
    c.arc(x, y, 4 * s, 0, Math.PI * 2);
    c.fill();
  }
  // Mist bands
  for (let r = 0; r < 3; r++) {
    const y = gy - (20 + r * 60) * s;
    const off = ((t * (8 + r * 4)) % W) - W;
    c.fillStyle = "rgba(190,230,210,0.07)";
    for (const dx of [off, off + W]) c.fillRect(dx, y - 20 * s, W, 40 * s);
  }
  // Fireflies
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 40; i++) {
    const x = rnd(i) * W + Math.sin(t * 0.7 + i * 2) * 40 * s;
    const y = rnd(i + 90) * gy + Math.cos(t * 0.9 + i) * 25 * s;
    const a = Math.max(0, Math.sin(t * 2.5 + i * 1.7));
    const gr = c.createRadialGradient(x, y, 0, x, y, 7 * s);
    gr.addColorStop(0, `rgba(220,255,120,${a})`);
    gr.addColorStop(1, "rgba(220,255,120,0)");
    c.fillStyle = gr;
    c.fillRect(x - 7 * s, y - 7 * s, 14 * s, 14 * s);
  }
  c.globalCompositeOperation = "source-over";
}

// ---------- Cyber City ----------
function cyberBg(c: C, g: Geom) {
  const { W, s, gy } = g;
  sky(c, g, ["#05020f", "#1a0833", "#4a0f4a"]);
  const sun = c.createRadialGradient(W / 2, gy - 180 * s, 0, W / 2, gy - 180 * s, 200 * s);
  sun.addColorStop(0, "rgba(255,80,200,0.5)");
  sun.addColorStop(1, "rgba(255,80,200,0)");
  c.fillStyle = sun;
  c.fillRect(0, 0, W, gy);
  for (let layer = 0; layer < 2; layer++) {
    const n = layer ? 18 : 26;
    for (let i = 0; i < n; i++) {
      const w = (W / n) * (0.7 + rnd(i + layer * 50) * 0.3);
      const x = (i / n) * W;
      const h = ((layer ? 120 : 200) + rnd(i + 7 + layer * 33) * (layer ? 200 : 180)) * s;
      c.fillStyle = layer ? "#0c0620" : "#1a1036";
      c.fillRect(x, gy - h, w, h);
      if (layer)
        for (let wy = gy - h + 10 * s; wy < gy - 20 * s; wy += 14 * s)
          for (let wx = x + 4; wx < x + w - 6; wx += 9 * s)
            if (rnd(wx * 0.3 + wy) > 0.6) {
              c.fillStyle = rnd(wx + wy) > 0.5 ? "rgba(0,240,255,0.55)" : "rgba(255,60,200,0.5)";
              c.fillRect(wx, wy, 4 * s, 6 * s);
            }
    }
  }
  platform(c, g, ["#1c1838", "#0a0818"], ["#0a0818", "#05020f"], "#00f0ff", "rgba(0,240,255,0.25)");
}
function cyberFx(c: C, g: Geom, t: number) {
  const { W, H, s, gy } = g;
  const ly = gy + 96 * s;
  c.fillStyle = "#05020f";
  c.fillRect(0, ly, W, H - ly);
  c.strokeStyle = "rgba(255,60,200,0.35)";
  c.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const y = ly + ((i + ((t * 0.6) % 1)) / 6) * (H - ly);
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }
  // Holographic rings flanking the arena
  c.globalCompositeOperation = "lighter";
  for (const k of [0, 1]) {
    const x = k ? W - g.sx(110) : g.sx(110);
    c.strokeStyle = "rgba(0,240,255,0.18)";
    c.fillStyle = "rgba(0,240,255,0.05)";
    c.fillRect(x - 40 * s, gy - 360 * s, 80 * s, 330 * s);
    for (let r = 0; r < 4; r++) {
      const y = gy - (80 + ((t * 60 + r * 80) % 320)) * s;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y, 50 * s, 12 * s, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.save();
    c.translate(x, gy - 420 * s);
    c.rotate(t * 0.8 * (k ? -1 : 1));
    c.strokeStyle = "rgba(255,80,220,0.6)";
    c.strokeRect(-22 * s, -22 * s, 44 * s, 44 * s);
    c.restore();
  }
  // Pulsing edge light rail
  const pulse = (t * 0.5) % 1;
  const rx = g.sx(-10 + pulse * 1020);
  const gr = c.createRadialGradient(rx, gy + 46 * s, 0, rx, gy + 46 * s, 80 * s);
  gr.addColorStop(0, "rgba(0,255,255,0.7)");
  gr.addColorStop(1, "rgba(0,255,255,0)");
  c.fillStyle = gr;
  c.fillRect(rx - 80 * s, gy + 6 * s, 160 * s, 80 * s);
  // Data motes
  for (let i = 0; i < 50; i++) {
    const y = (1 - ((rnd(i) + t * (0.03 + rnd(i + 5) * 0.05)) % 1)) * H;
    c.fillStyle = i % 2 ? "rgba(0,240,255,0.6)" : "rgba(255,80,220,0.6)";
    c.fillRect(rnd(i + 60) * W, y, 2, 6);
  }
  c.globalCompositeOperation = "source-over";
}

const PAINTERS: Partial<
  Record<BiomeId, { bg: (c: C, g: Geom) => void; fx: (c: C, g: Geom, t: number) => void }>
> = {
  frozen: { bg: frozenBg, fx: frozenFx },
  jungle: { bg: jungleBg, fx: jungleFx },
  cyber: { bg: cyberBg, fx: cyberFx },
};

export const drawArenaBg = (id: BiomeId, c: C, g: Geom) => PAINTERS[id]?.bg(c, g);
export const drawArenaFx = (id: BiomeId, c: C, g: Geom, t: number) => PAINTERS[id]?.fx(c, g, t);
