# REALM CLASH Character Rebuild and Skull Face

## What will change
- Rework the six existing in-match fighters and their selection portraits into a cohesive, richly shaded pixel-art style inspired by the uploaded reference, while keeping each fighter's unique identity, equipment, and elemental colors.
- Add Skull Face as the seventh selectable fighter for both player and opponent, with a skeletal silhouette, blue spirit-fire accents, and ghost-summoning special and ultimate attacks.
- Keep the current menu flow, arenas, controls, combat rules, and procedural-art approach. Skull Face will have no home bonus unless one is specified later.
- Update the roster checklist and README, then run focused tests, type/build/lint checks, and verify the character-selection and combat result in the preview where possible.

## Technical approach
- Extend the existing fighter registry and projectile simulation in `src/game/data.ts` and `src/game/sim.ts`.
- Keep procedural fighter rendering in `src/game/render.ts`; update the existing portrait renderer and selection UI rather than introducing a separate art pipeline.
- Add focused tests for the seven-fighter roster and Skull Face's ghost attacks, plus preserve navigation and home-advantage coverage.

## Boundaries
- The uploaded image guides the shared pixel-art treatment; it will not be embedded as a game asset, and the other fighters will not be turned into copies of Skull Face.
- No backend, monetization, online play, or deployment changes.