import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Flame,
  HelpCircle,
  Map,
  Settings2,
  Swords,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameView } from "@/components/GameView";
import type { Difficulty } from "@/game/ai";
import { Sfx } from "@/game/audio";
import { BIOMES, FIGHTERS, homeAdvantage, type BiomeId, type FighterId } from "@/game/data";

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

type Screen = "home" | "howto" | "settings" | "character" | "arena" | "game";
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
  const selectedArena = BIOMES.find((b) => b.id === arena);
  const bonus = homeAdvantage(pick, arena);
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
        onSelect={() => setScreen("character")}
        onHome={() => setScreen("home")}
      />
    );

  return (
    <main className="menu-bg compact-menu min-h-svh flex flex-col items-center justify-center gap-5 p-4 text-center">
      {screen === "home" && (
        <>
          <p className="eyebrow">Four Realms · One Champion</p>
          <h1 className="title-xl">REALM CLASH</h1>
          <div className="selection-summary" aria-live="polite">
            <p>
              {FIGHTERS[pick].name} <span aria-hidden="true">·</span> {selectedArena?.name}
            </p>
            {bonus && (
              <p className="home-bonus">
                <Zap aria-hidden="true" /> HOME ADVANTAGE — {bonus.description}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3 w-full max-w-sm">
            <Button variant="ghost" className="menu-btn" onClick={() => go("character")}>
              <Users /> CHOOSE CHARACTER
            </Button>
            <Button variant="ghost" className="menu-btn" onClick={() => go("arena")}>
              <Map /> CHOOSE ARENA
            </Button>
            <Button variant="ghost" className="menu-btn primary" onClick={() => go("game")}>
              <Swords /> PLAY
            </Button>
          </div>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="menu-tool"
              aria-label="How to Play"
              title="How to Play"
              onClick={() => go("howto")}
            >
              <HelpCircle />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="menu-tool"
              aria-label="Settings"
              title="Settings"
              onClick={() => go("settings")}
            >
              <Settings2 />
            </Button>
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
          <Button variant="ghost" className="menu-btn mt-6 w-full" onClick={() => go("home")}>
            Back
          </Button>
        </div>
      )}
      {screen === "settings" && (
        <div className="panel w-80 flex flex-col gap-4">
          <h2 className="title-lg">Settings</h2>
          <Button
            variant="ghost"
            className="menu-btn"
            onClick={() => setSettings({ ...settings, sound: !settings.sound })}
          >
            Sound: {settings.sound ? "On" : "Off"}
          </Button>
          <Button
            variant="ghost"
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
          </Button>
          <Button
            variant="ghost"
            className="menu-btn"
            onClick={() =>
              setSettings({
                ...settings,
                touch: settings.touch === "auto" ? "on" : settings.touch === "on" ? "off" : "auto",
              })
            }
          >
            Touch controls: {settings.touch}
          </Button>
          <Button variant="ghost" className="menu-btn" onClick={() => go("home")}>
            Back
          </Button>
        </div>
      )}
      {screen === "character" && (
        <>
          <h2 className="title-lg">Choose Your Character</h2>
          <div className="grid gap-3 sm:grid-cols-2 max-w-xl w-full">
            {(Object.keys(FIGHTERS) as FighterId[]).map((id) => {
              const f = FIGHTERS[id];
              return (
                <Button
                  variant="ghost"
                  key={id}
                  className={`fighter-card ${id} ${pick === id ? "selected" : ""}`}
                  aria-pressed={pick === id}
                  aria-label={`${f.name}, ${f.title}`}
                  onClick={() => {
                    setPick(id);
                    go("home");
                  }}
                >
                  <span className="card-heading">
                    {id === "kito" ? <Zap /> : <Flame />} {f.name}{" "}
                    {pick === id && <Check aria-label="Selected" />}
                  </span>
                  <span>{f.title}</span>
                  <span className="text-xs text-muted-foreground">
                    Home: {f.homeBiome ? (BIOMES.find((b) => b.id === f.homeBiome)?.name ?? "Unknown") : "Unassigned"}
                  </span>
                  {f.homeAdvantage ? (
                    <>
                      <span className="home-bonus text-xs">
                        {arena === f.homeBiome ? "HOME ADVANTAGE · ACTIVE" : "HOME ADVANTAGE"}
                      </span>
                      <span className="text-xs text-muted-foreground">{f.homeAdvantage.description}</span>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      No home advantage until the Shadow Realm is available.
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
          <Button variant="ghost" className="menu-btn" onClick={() => go("home")}>
            <ArrowLeft /> BACK
          </Button>
        </>
      )}
      {screen === "arena" && (
        <>
          <h2 className="title-lg">Choose Your Arena</h2>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 max-w-xl w-full">
            {BIOMES.filter((b) => b.available).map((b) => (
              <Button
                variant="ghost"
                key={b.id}
                className={`arena-card ${b.id} ${arena === b.id ? "selected" : ""}`}
                aria-label={b.name}
                aria-pressed={arena === b.id}
                onClick={() => {
                  setArena(b.id);
                  go("home");
                }}
              >
                <span className="card-heading">
                  {b.name} {arena === b.id && <Check aria-label="Selected" />}
                </span>
                <span className="text-xs text-muted-foreground">{b.description}</span>
                {FIGHTERS[pick].homeBiome === b.id && (
                  <span className="home-bonus text-xs">HOME ADVANTAGE · {FIGHTERS[pick].name}</span>
                )}
              </Button>
            ))}
          </div>
          <Button variant="ghost" className="menu-btn" onClick={() => go("home")}>
            <ArrowLeft /> BACK
          </Button>
        </>
      )}
    </main>
  );
}
