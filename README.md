# entry-openworld209-20261224

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/kongfuchongerhao/entry-openworld209-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/kongfuchongerhao/entry-openworld209-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**SALTFALL ATLAS — walk and sail a drowned salt-flat world, light its six beacons, chart twelve fragments · 8 landmarks, 4 talkers, one skiff**

You are the cartographer of the Saltfall: 3,600 × 2,600 paces of
bleached salt pan, teal shallows and one packed-stone causeway
joining eight named landmarks — Gullspire Lighthouse, the Saltfall
Observatory, the wreck of the Brine Widow, the Nine-Sail Windmill,
the Arch of the Low Tide, the Tarpmarket of Sef, the Choir of
Crystal Spires and the Long Causeway. Cross it on foot (WASD,
Shift to sprint on a stamina budget) or board the sand-skiff with
E and sail the wet salt at twice walking pace.

- Four interlocking systems, all on screen: the beacon ledger
  (six braziers to light, each landmark plate flips dark → lit),
  the fragment hunt (twelve glowing chart pieces), the talkers
  (four named NPCs whose two lines each teach a system), and the
  drawn route — click anywhere, or on the full chart (M), and a
  dashed oxblood route with pace count plots your journey; the
  minimap mirrors it live with beacons, fragments, skiff and hero.
- The arc: hear Maren out → light Gullspire → sail the causeway
  loop lighting beacons and gathering fragments → hear all four
  talkers → return to the Observatory and close the atlas at
  6/6 · 12/12 · 4/4. No fail state, no dead buttons: every prompt
  (talk / board / light / step off) is one E key, context-read.
- Art: one held palette — bleached salt, teal shallows, oxblood
  and brass; cracked-pan lattice, glinting pools, long shadows,
  a feather-hatted hero readable as a silhouette, dusk vignette.
- Static files under `game/` (engine, art and HUD in one authored
  `game/src/main.js`, world data in `game/src/world.js`), no build
  step, no network, zero audio. `main.ts` hands in `game/` +
  `screenshots/` and writes
  `dossier.json` with the kit's vendored library. Screenshots are
  real renders staged by the engine's own `?shot=` scenes
  (cover mid-journey at the lit lighthouse, under sail past the
  wreck, the full chart, and the atlas whole at 6/6 · 12/12 · 4/4).
