import { useEffect, useRef, useState } from "react";
import type { Difficulty } from "@/game/ai";
import type { Sfx } from "@/game/audio";
import type { BiomeId, FighterId } from "@/game/data";
import { GameEngine } from "@/game/engine";
import type { Action } from "@/game/input";

interface Props {
  p1: FighterId;
  p2: FighterId;
  biome: BiomeId;
  difficulty: Difficulty;
  sfx: Sfx;
  touch: boolean;
  onSelect: () => void;
  onHome: () => void;
}

export function GameView({ p1, p2, biome, difficulty, sfx, touch, onSelect, onHome }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<0 | 1 | -1 | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const eng = new GameEngine(canvas, {
      p1,
      p2,
      biome,
      difficulty,
      sfx,
      touch,
      onMatchEnd: (w) => setResult(w),
      onPauseToggle: () => setPaused((p) => !p),
    });
    engineRef.current = eng;
    eng.start();
    return () => eng.destroy();
  }, [p1, p2, biome, difficulty, sfx, touch]);

  useEffect(() => {
    engineRef.current?.setPaused(paused || result !== null);
  }, [paused, result]);

  const bind = (a: Action) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      sfx.unlock();
      engineRef.current?.input.press(a);
    },
    onPointerUp: () => engineRef.current?.input.release(a),
    onPointerLeave: () => engineRef.current?.input.release(a),
    onPointerCancel: () => engineRef.current?.input.release(a),
  });

  return (
    <div
      className="fixed inset-0 select-none overflow-hidden bg-background"
      style={{ touchAction: "none" }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <button className="pause-btn" onClick={() => setPaused(true)} aria-label="Pause">
        II
      </button>
      {touch && (
        <>
          <div className="touch-pad left">
            <button className="touch-key" {...bind("left")} aria-label="Move left">
              ◀
            </button>
            <button className="touch-key" {...bind("down")} aria-label="Crouch">
              ▼
            </button>
            <button className="touch-key" {...bind("right")} aria-label="Move right">
              ▶
            </button>
          </div>
          <div className="touch-pad right">
            <button className="touch-key" {...bind("up")}>
              JUMP
            </button>
            <button className="touch-key" {...bind("block")}>
              BLOCK
            </button>
            <button className="touch-key accent" {...bind("special")}>
              SPEC
            </button>
            <button className="touch-key" {...bind("light")}>
              LIGHT
            </button>
            <button className="touch-key" {...bind("heavy")}>
              HEAVY
            </button>
            <button className="touch-key ult" {...bind("ultimate")}>
              ULT
            </button>
          </div>
        </>
      )}
      {paused && result === null && (
        <div className="overlay">
          <h2 className="title-lg">PAUSED</h2>
          <button className="menu-btn" onClick={() => setPaused(false)}>
            Resume
          </button>
          <button
            className="menu-btn"
            onClick={() => {
              engineRef.current?.rematch();
              setPaused(false);
            }}
          >
            Restart Match
          </button>
          <button className="menu-btn" onClick={onHome}>
            Main Menu
          </button>
        </div>
      )}
      {result !== null && (
        <div className="overlay">
          <h2 className="title-lg">
            {result === 0 ? "VICTORY" : result === 1 ? "DEFEAT" : "DRAW"}
          </h2>
          <button
            className="menu-btn"
            onClick={() => {
              engineRef.current?.rematch();
              setResult(null);
              setPaused(false);
            }}
          >
            Rematch
          </button>
          <button className="menu-btn" onClick={onSelect}>
            Fighter Select
          </button>
          <button className="menu-btn" onClick={onHome}>
            Main Menu
          </button>
        </div>
      )}
    </div>
  );
}
