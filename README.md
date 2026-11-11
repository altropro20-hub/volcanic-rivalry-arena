# REALM CLASH

Browser 2.5D fighter. Keys: A/D move, W jump, S crouch, J light, K heavy, L block, U special, I ultimate, Esc pause. Touch controls appear on phones. Best of three, 99s rounds. Use CHOOSE CHARACTER and CHOOSE ARENA from the compact main menu, then PLAY. Choices survive BACK and returning from a match, but reset on reload. Four arenas: Volcanic Kingdom (default), Frozen Wasteland, Mystic Jungle, Cyber City.

## Assets
No imported assets. All fighters, arena and effects are drawn procedurally on canvas; all sounds are generated with Web Audio. Fonts (Cinzel, Rajdhani) load from Google Fonts (SIL Open Font License).

## Run / build
- `bun install` then `bun run dev` (local dev server)
- `bun run build` (production build), `bunx vitest run` (tests), `npx eslint src` (lint)

## Code layout
`src/game`: data.ts (fighters/biomes), sim.ts (combat, fighter state, rounds), ai.ts (CPU), input.ts (keyboard + touch), render.ts (fighters, HUD, volcanic arena), arenas.ts (other arenas), audio.ts (generated sound), engine.ts (delta-time loop).

## Home advantages
- Kito in Cyber City: +10% combat energy gain, including hits dealt, hits received and blocks; meter remains capped at 100.
- Raku in Volcanic Kingdom: +5% unblocked special/ultimate damage. Basic attacks and chip damage are unchanged.
- Bonuses apply equally to player and CPU, persist across rounds and rematches, and never activate outside the fighter's home arena. No passive energy regeneration or new cooldown system.
