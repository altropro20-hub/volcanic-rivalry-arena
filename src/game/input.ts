import type { Controls } from "./sim";

export type Action =
  "left" | "right" | "up" | "down" | "light" | "heavy" | "block" | "special" | "ultimate";

const KEYMAP: Record<string, Action> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyJ: "light",
  KeyK: "heavy",
  KeyL: "block",
  KeyU: "special",
  KeyI: "ultimate",
};

/** Shared by keyboard and touch. Attack presses latch until the next sim read. */
export class InputManager {
  private held = new Set<Action>();
  private latched = new Set<Action>();
  private onPause: () => void;
  constructor(onPause: () => void) {
    this.onPause = onPause;
  }

  press(a: Action) {
    if (!this.held.has(a)) this.latched.add(a);
    this.held.add(a);
  }
  release(a: Action) {
    this.held.delete(a);
  }
  clear() {
    this.held.clear();
    this.latched.clear();
  }

  private down = (e: KeyboardEvent) => {
    if (e.code === "Escape" || e.code === "KeyP") {
      e.preventDefault();
      if (!e.repeat) this.onPause();
      return;
    }
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat) this.press(a);
  };
  private up = (e: KeyboardEvent) => {
    const a = KEYMAP[e.code];
    if (a) this.release(a);
  };
  private blur = () => this.clear();

  attach() {
    window.addEventListener("keydown", this.down);
    window.addEventListener("keyup", this.up);
    window.addEventListener("blur", this.blur);
  }
  detach() {
    window.removeEventListener("keydown", this.down);
    window.removeEventListener("keyup", this.up);
    window.removeEventListener("blur", this.blur);
  }

  read(): Controls {
    const h = this.held,
      l = this.latched;
    const c: Controls = {
      left: h.has("left"),
      right: h.has("right"),
      up: h.has("up") || l.has("up"),
      down: h.has("down"),
      block: h.has("block"),
      light: l.has("light"),
      heavy: l.has("heavy"),
      special: l.has("special"),
      ultimate: l.has("ultimate"),
    };
    l.clear();
    return c;
  }
}
