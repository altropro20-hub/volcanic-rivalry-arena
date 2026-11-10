# REALM CLASH

Browser 2.5D fighter. Keys: A/D move, W jump, S crouch, J light, K heavy, L block, U special, I ultimate, Esc pause. Touch controls appear on phones. Best of three, 99s rounds. Pick one of four cosmetic arenas (Volcanic Kingdom, Frozen Wasteland, Mystic Jungle, Cyber City) on the select screen.

## Assets
No imported assets. All fighters, arena and effects are drawn procedurally on canvas; all sounds are generated with Web Audio. Fonts (Cinzel, Rajdhani) load from Google Fonts (SIL Open Font License).

## Run / build
- `bun install` then `bun run dev` (local dev server)
- `bun run build` (production build), `bunx vitest run` (tests), `npx eslint src` (lint)

## Code layout
`src/game`: data.ts (fighters/biomes), sim.ts (combat, fighter state, rounds), ai.ts (CPU), input.ts (keyboard + touch), render.ts (fighters, HUD, volcanic arena), arenas.ts (other arenas), audio.ts (generated sound), engine.ts (delta-time loop).
