import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GameView } from "@/components/GameView";
import type { Difficulty } from "@/game/ai";
import { Sfx } from "@/game/audio";
import { BIOMES, FIGHTERS, type BiomeId, type FighterId } from "@/game/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "REALM CLASH — 2.5D Fantasy Fighter" },
      {
        name: "description",
        content:
          "Play REALM CLASH in your browser: Kito the Storm Warrior vs Raku the Ember King across four selectable arenas.",
      },
      { property: "og:title", content: "REALM CLASH — 2.5D Fantasy Fighter" },
      {
        property: "og:description",
        content:
          "A browser fighting game for desktop and mobile. Lightning vs fire across four arenas, best of three.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});

type Screen = "home" | "howto" | "settings" | "select" | "game";
interface Settings {
  sound: boolean;
  difficulty: Difficulty;
  touch: "auto" | "on" | "off";
}
const sfx = new Sfx();

function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [pick, setPick] = useState<FighterId>("kito");
  const [arena, setArena] = useState<BiomeId>("volcanic");
  const [settings, setSettings] = useState<Settings>({
    sound: true,
    difficulty: "normal",
    touch: "auto",
  });
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem("realmclash.settings");
      if (s) setSettings((d) => ({ ...d, ...JSON.parse(s) }));
    } catch {
      /* ignore */
    }
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  useEffect(() => {
    sfx.enabled = settings.sound;
    localStorage.setItem("realmclash.settings", JSON.stringify(settings));
  }, [settings]);

  const touch = settings.touch === "on" || (settings.touch === "auto" && coarse);
  const go = (s: Screen) => {
    sfx.unlock();
    setScreen(s);
  };

  if (screen === "game")
    return (
      <GameView
        p1={pick}
        p2={pick === "kito" ? "raku" : "kito"}
        biome={arena}
        difficulty={settings.difficulty}
        sfx={sfx}
        touch={touch}
        onSelect={() => setScreen("select")}
        onHome={() => setScreen("home")}
      />
    );

  return (
    <main className="menu-bg min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      {screen === "home" && (
        <>
          <p className="eyebrow">Four Realms · One Champion</p>
          <h1 className="title-xl">REALM CLASH</h1>
          <div className="flex flex-col gap-3 w-64">
            <button className="menu-btn primary" onClick={() => go("select")}>
              Play
            </button>
            <button className="menu-btn" onClick={() => go("howto")}>
              How to Play
            </button>
            <button className="menu-btn" onClick={() => go("settings")}>
              Settings
            </button>
          </div>
        </>
      )}
      {screen === "howto" && (
        <div className="panel max-w-xl text-left">
          <h2 className="title-lg text-center">How to Play</h2>
          <ul className="space-y-1 mt-4">
            <li>
              <b>Move:</b> A / D or ← →
            </li>
            <li>
              <b>Jump:</b> W or ↑
            </li>
            <li>
              <b>Crouch:</b> S or ↓
            </li>
            <li>
              <b>Light:</b> J · <b>Heavy:</b> K · <b>Block:</b> L (hold)
            </li>
            <li>
              <b>Special:</b> U · <b>Ultimate:</b> I (needs a full meter)
            </li>
            <li>
              <b>Pause:</b> Esc or P
            </li>
          </ul>
          <p className="mt-4 text-muted-foreground">
            Fill your meter by hitting and being hit. Win two rounds. 99 seconds per round — if time
            runs out, more health wins. On phones, use the on-screen buttons.
          </p>
          <button className="menu-btn mt-6 w-full" onClick={() => go("home")}>
            Back
          </button>
        </div>
      )}
      {screen === "settings" && (
        <div className="panel w-80 flex flex-col gap-4">
          <h2 className="title-lg">Settings</h2>
          <button
            className="menu-btn"
            onClick={() => setSettings({ ...settings, sound: !settings.sound })}
          >
            Sound: {settings.sound ? "On" : "Off"}
          </button>
          <button
            className="menu-btn"
            onClick={() =>
              setSettings({
                ...settings,
                difficulty:
                  settings.difficulty === "easy"
                    ? "normal"
                    : settings.difficulty === "normal"
                      ? "hard"
                      : "easy",
              })
            }
          >
            CPU: {settings.difficulty}
          </button>
          <button
            className="menu-btn"
            onClick={() =>
              setSettings({
                ...settings,
                touch: settings.touch === "auto" ? "on" : settings.touch === "on" ? "off" : "auto",
              })
            }
          >
            Touch controls: {settings.touch}
          </button>
          <button className="menu-btn" onClick={() => go("home")}>
            Back
          </button>
        </div>
      )}
      {screen === "select" && (
        <>
          <h2 className="title-lg">Choose Your Fighter</h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl w-full">
            {(Object.keys(FIGHTERS) as FighterId[]).map((id) => {
              const f = FIGHTERS[id];
              return (
                <button
                  key={id}
                  className={`fighter-card ${id} ${pick === id ? "selected" : ""}`}
                  onClick={() => setPick(id)}
                >
                  <span className="title-lg">{f.name}</span>
                  <span className="eyebrow">{f.title}</span>
                  <span className="text-sm text-muted-foreground">{f.blurb}</span>
                  <span className="text-xs">
                    Special: {f.attacks.special.name} · Ultimate: {f.attacks.ultimate.name}
                  </span>
                </button>
              );
            })}
          </div>
          <h2 className="title-lg">Choose Your Arena</h2>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl w-full">
            {BIOMES.filter((b) => b.available).map((b) => (
              <button
                key={b.id}
                className={`arena-card ${b.id} ${arena === b.id ? "selected" : ""}`}
                onClick={() => setArena(b.id)}
                aria-pressed={arena === b.id}
              >
                <span className="font-bold tracking-wide">{b.name}</span>
                <span className="text-xs text-muted-foreground">{b.description}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button className="menu-btn" onClick={() => go("home")}>
              Back
            </button>
            <button className="menu-btn primary" onClick={() => go("game")}>
              Fight!
            </button>
          </div>
        </>
      )}
    </main>
  );
}
