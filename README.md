# Match Point Mayhem

**Fresh project · Version 0.2 · December 2026**

A controller-first arcade tennis roguelite. This is a clean rebuild from the uploaded GDD and sprite references; no code from the earlier HTML prototype is reused.

## Offline snapshots

Download the raw [playable game](offline/Mayhem-Animated.html) or [animation room](offline/Animation-Room.html) and open it in a browser. Both snapshots embed all required artwork. The playable HTML includes single-stick controls and 160 px player cells. See [QA and integration notes](docs/QA.md) for test results, controls and limitations.

The [PNG masters](assets/masters/) are the editable sources for the six characters, stadium, animated spectators and equipment. The runtime uses the smaller [WebP atlases](assets/animations/). The [art study](docs/Art-Study.md) records the earlier design work.

## Current architecture

- **TypeScript gameplay core** — deterministic 60 Hz fixed-step simulation, court-space ball physics, scoring, opponent behavior, character data, item data and run state.
- **PixiJS 8.23.0 renderer** — GPU-backed scene graph, custom perspective court renderer, crisp pixel-art textures and hit effects.
- **Vite 8.4.4** — browser dev server and production build.
- **Electron 45.8.2** — Windows/Linux desktop shell using the same web project.
- **Offline single-file build** — generated from the same TypeScript gameplay core, with a Canvas2D renderer and embedded animation atlases. It runs without CDN access or a local server.

The PixiJS version uses the official v8 asynchronous `Application.init()` flow and WebGL renderer preference. WebGL is selected for production stability; WebGPU is not required. See the PixiJS 8 docs: https://pixijs.com/8.x/guides/components/application and https://pixijs.com/8.x/guides/components/renderers.

## Run it

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open the address printed by Vite (default `http://localhost:5173`).

## Build the browser and offline editions

```bash
npm run build
```

Outputs:

- `dist/index.html` — modular PixiJS browser build (with its hashed JS/CSS and asset files).
- `dist/match-point-mayhem-offline.html` — single-file offline build with embedded atlases and the shared TypeScript simulation.

The offline HTML can be copied to another computer and opened directly in a modern browser. It uses Canvas2D for its standalone renderer so there is no dependency download, server or internet connection required.

## Desktop shell

Desktop app (builds the production web bundle first):

```bash
npm run desktop
```

Desktop development mode (keep the Vite server running in a second terminal):

```bash
# Terminal 1
npm run dev

# Terminal 2 — macOS / Linux
MPM_DEV=1 npm run desktop:dev

# Terminal 2 — Windows PowerShell
$env:MPM_DEV='1'; npm run desktop:dev
```

For packaging, run one of:

```bash
npm run package:windows
npm run package:linux
```

Packages are emitted to `release/`. Build native packages on the target OS or in a compatible CI runner. Steam Deck is targeted through the Linux build and controller-first UI; test the final package on device before distribution. Console ports are explicitly out of scope.

## Controls

### Gamepad (Xbox-style mapping)

| Input | Action |
|---|---|
| Left stick | Move and aim in screen coordinates, including on serve |
| D-pad left / right | Cycle controls, gear and skills during play |
| A | Drive |
| B | Slice |
| X | Lob |
| Hold / release shot button | Charge power; release to swing |
| LB | Dash (uses stamina) |
| Y | Character ability (cooldown) |
| RB | Signature Hype Shot (at 100 Hype) |
| Start | Pause |

### Keyboard

| Keys | Action |
|---|---|
| WASD | Move |
| TFGH | Aim |
| J / K / L | Drive / Slice / Lob |
| Hold / release J/K/L | Charge / swing |
| Left Shift | Dash |
| E | Character ability |
| Space | Hype Shot |
| Esc | Pause |

In local 1v1 a single gamepad goes to Player 2 alongside keyboard Player 1. Two pads control the players separately. Keyboard Player 2 can use arrow keys, numpad 4/5/6/8 for aim, numpad 1/2/3 for shots, numpad 0 for dash, numpad 7 for ability and numpad 9 for Hype.

## Design decisions already confirmed

- Mario Tennis 64 camera composition with Mario Tennis Aces-level effects, translated into a modern pixel-art / 2.5D presentation.
- Balanced skill-first rallies; readable land markers and court-space rules.
- Single-stick movement and aiming; dedicated Drive/Slice/Lob buttons; charge + timing execution.
- Traditional tennis scoring with short sets in regular tour matches (first to 4 games, win by 2, tiebreak at 3–3); full sets in exhibition and boss encounters. Boss matches are best of five sets. Other matches are best of three.
- Three starting characters: Rex, Coco, Titan. Mimi, Professor Net and Lucky are challenge unlocks.
- Three circuits, branching node progression, 3 starting lives, rematch-or-continue choice, reward draft and escalating court chaos.
- Local 1v1 only for multiplayer in the current scope; no online mode in this build. Console ports are canceled and out of scope.
- Target platforms: browser, Windows, Linux and Steam Deck.

## Current playable scope / known gaps

This delivery is a **first playable vertical slice**, not the finished commercial game. Included: one-player rallies against a baseline AI, three shot types, shared gamepad movement and aim, timing grades, stamina/dash, Hype, special and character abilities, short-set tour scoring, tiebreaks, per-game modifiers/objects, win/loss flow, item draft and local 1v1 input wiring.

The following systems are still incomplete or placeholder-level and should not be treated as production-ready: complete player-vs-player balancing, the full 70-item content pool and event-hook matrix, advanced adaptive opponent strategy, multi-phase bosses, court hazards for every modifier, complete branching map/shop/training node content, full manual serving faults/let rules, doubles (out of scope), audio soundtrack, save migration, daily seeds and Steam Deck device certification.

## Animation room

Open [assets/animations/preview.html](assets/animations/preview.html) in a local checkout. Choose a clip, pause, advance a frame or mirror both views. All six characters are available for visual QA here. The playable roster still starts with Rex, Coco and Titan.

The PixiJS and standalone apps sample the same [animation assets](assets/animations/) using [Motion.ts](src/render/Motion.ts). The core emits a per-fighter action and timestamp at legal contact. Sprite timing cannot award a hit. Original uploads remain in assets/references. Run npm run test:smoke after changing the atlas layout or the animation cues. The core build regenerates public/core.js before dev or production use.

Read [AGENTS.md](AGENTS.md) before the four specialist profiles in .github/agents/.
