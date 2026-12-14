# Pocket Planet Revival

**v0.4 Saga & Bloom Demo** is a self-contained, mobile-first botanical match-3 and planet-restoration game. It runs in the template's React, TypeScript, Vite, and Tailwind CSS stack. The game has no backend, remote media, external fonts, runtime network APIs, or additional application dependencies.

## Run

```sh
npm run dev
```

The native live preview opens the illustrated title screen. Choose **Begin Revival**, then tap **BLOOM** to play. All art and sound are available locally.

```sh
npm run build
npm run preview
```

The production build is written to `dist/`, including its local `art/` directory.

## Play

- **Bloom Match:** Swipe at least 16 pixels, or tap two adjacent gems. Match three to gather resources, four for a Stream Gem, an L or T for a Bloom Bomb, or five for a Prism Lotus. Swap specials together for combined effects.
- **Accessible board controls:** Tab to a gem, navigate with arrow keys, and select with Enter or Space. With a gem selected, an arrow key swaps in that direction.
- **Round goals:** Heal cracked clay and collect the requested botanicals. A friendly hint appears after four idle seconds. Remaining moves become Petal Rush specials. Running out of moves never removes resources: take five more for free or harvest a fresh board.
- **Nurture:** Hold the Starter Sprout or hold Space while exploring the valley. Every 2.5 seconds, a Bloom Wave awards Seeds and Dew. Settings offers a 12-second hands-free pour.
- **Explore:** Drag the valley vertically, scroll a mouse wheel, or use the four region markers. Tap a stone basin to plant or upgrade. Different neighboring habitats activate a non-stacking production bonus.
- **Grow:** Restore twelve habitats across four regions, awaken three Waystones, and revive the Ancient Heart Tree. Each habitat has five levels and three visual stages. Replanting preserves biodiversity records and cannot farm repeat Stars.
- **Collect:** Claim milestones, welcome wildlife and lost critters, place decorations, buy Dew blessings, and gather Star Chests. Tap Pip for a little encouragement.
- **Relax:** Music and sound start muted. Settings includes separate volumes, reduced motion, larger text, gentle haptics, and an always-day option. Close sheets with their close button, backdrop, or Escape.

## Source Map

| File or directory                   | Responsibility                                                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/App.tsx`                       | Native app entry, contained phone shell, navigation, animation lifecycle, and announcements                             |
| `src/game/types.ts`, `constants.ts` | Typed game schema, exact world coordinates, adjacency, objectives, and economy tables                                   |
| `src/game/match3Engine.ts`          | Seeded pure board generation, objective-aware hints, special combinations, gravity, shuffling, boosters, and Petal Rush |
| `src/game/simulation.ts`            | Clamped simulation ticks, production, hold-to-nurture, restoration, blessings, events, chests, and offline growth       |
| `src/art/svgArt.tsx`                | One prefixed SVG definition library for botanical jewels, special overlays, portraits, and interface art                |
| `src/art/spriteBakery.ts`           | Seeded painterly primitives, grain, local painted layers, and cached 256-pixel evolution sprites                        |
| `src/art/worldRenderer.ts`          | High-DPI 390 x 1840 world, camera, hit testing, illustrated terrain, weather, wildlife, comparison, and PNG export      |
| `src/art/effects.ts`                | Imperative particle, reward-orb, beam, and shockwave rendering                                                          |
| `src/game/audio.ts`                 | Gesture-unlocked procedural score and effects, smooth envelopes, filtering, delay, and master compression               |
| `src/game/storage.ts`               | Versioned local saves, validation, in-memory fallback, names, and guarded haptics                                       |
| `src/game/supportDemo.ts`           | Isolated confirmation-only tip simulation, with no payment processing or gameplay effects                               |
| `src/ui/`                           | Title, HUD, dock, valley controls, puzzle surface, accessible sheets, progression, settings, and postcard               |
| `src/styles/`                       | Shell, board, sheet, motion, and responsive styles                                                                      |
| `public/art/`                       | Bundled original storybook illustrations and transparent painted sprite layers                                          |

## Saves and Comfort

Resources are stored as floats and rounded only for display. Progress and the current board save after discrete actions, approximately every five seconds, and when leaving the page. Blocked storage falls back to memory. Offline production is capped at eight hours; a welcome-back message appears only after at least one minute away and a meaningful harvest. The reset action requires confirmation.

The optional support screen is a simulation. It accepts no payment details, makes no network requests, moves no funds, and grants no rewards.

## Verification

```sh
./node_modules/.bin/tsc --noEmit
node scripts/verify.mjs
npm run build
```

The repeatable verification suite uses Node assertions and the template's existing bundler. It exercises 400 seeded boards, thousands of moves, all special combinations, all boosters, deadlock safety, Petal Rush, free extensions, non-farmable restoration, all four regions, the finale, Star Chests, blessings, offline limits, and mock-payment confirmation.
