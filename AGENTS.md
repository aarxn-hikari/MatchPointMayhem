# Match Point Mayhem — Agent Instructions

These instructions apply to every coding and content agent working in this repository. Read this file before using any specialist agent profile in `.github/agents/`.

## 1. Product identity and non-negotiable direction

Match Point Mayhem is a **skill-first arcade tennis roguelite**. The rally should be satisfying without items; roguelite builds amplify the tennis rather than replace player skill.

The current product baseline is defined by the latest owner-approved decisions and `Match_Point_Mayhem_GDD_v1.0.md` (when that file is present in the workspace). Important locked decisions:

- **Camera:** elevated Mario Tennis-style view from behind the near baseline, looking toward the far player. It is not isometric and not a flat side view.
- **Presentation:** 2.5D hybrid. Perspective court and depth-aware scene; handcrafted pixel-art characters; 3D ball position/velocity; shadows, landing markers, modern VFX and restrained camera emphasis.
- **Core controls:** left stick moves; right stick independently aims; dedicated Drive / Slice / Lob buttons; hold to charge and release near contact; timing determines quality.
- **Gameplay:** full-court movement within each player's own half; positioning, anticipation, shot selection and timing are essential.
- **Scoring:** traditional Love / 15 / 30 / 40 / Deuce / Advantage. Regular and elite Tour matches use best-of-three short sets (first to four games, win by two, tiebreak at 3–3). Major matches and circuit bosses use best-of-five full sets (first to six games, win by two, tiebreak at 6–6). Tiebreak is first to seven, win by two unless a clearly specified tournament rule says otherwise. Exhibition and local presets are configurable.
- **Run:** three circuits, seeded branching route, escalating court chaos, three starting lives, item drafts, shops/events/recovery opportunities, bosses, adaptive target duration around 35–45 minutes.
- **Failure:** first match loss costs one life; player chooses rematch or move on. Winning the rematch does not restore the life. Losing the rematch costs one additional life. The exact Move On penalty and failed-rematch route handling remain TBD; do not invent a final rule.
- **Characters:** retain the six GDD identities: Rex, Coco, Titan, Mimi, Professor Net and Lucky. Three initial characters (Rex, Coco, Titan); Mimi, Professor Net and Lucky unlock through challenges. Names remain working names unless explicitly changed.
- **Builds:** dedicated equipment slots plus stackable passive effects/synergies. Starting capacity is fixed; rare opportunities may expand selected slots. Synergies should escalate and occasionally become very powerful while preserving readability and execution skill.
- **Abilities:** shared Hype meter for a character-specific Hype Shot plus a manually activated character ability and automatic passive traits.
- **Modes:** Roguelite Tour, Exhibition, Tournament and Training. Local 1v1 only; no doubles. Competitive and Chaos rulesets. Two gamepads are primary; keyboard + gamepad is supported.
- **Narrative:** minimal. Character personality and expressive presentation, not a long story campaign or management simulation.
- **Platforms:** browser, Windows, Linux and Steam Deck. **Console ports are explicitly cancelled/out of scope.** Online 1v1 is a possible later consideration, not part of current implementation scope.
- **Technology:** TypeScript, PixiJS 8, Vite, custom deterministic 60 Hz simulation, custom input abstraction, Electron desktop packaging, plus a self-contained offline HTML build. Do not switch to Unity/C# or another stack without explicit owner approval.

## 2. Repository reality (inspect before assuming)

Current important paths:

| Area | Current path | Responsibility |
|---|---|---|
| Gameplay/domain core | `src/core/Engine.ts` | `MPM` namespace, types/data, seeded RNG, match/run state, ball physics, scoring, AI and item effects |
| Input | `src/input/InputManager.ts` | Keyboard/Gamepad API sampling into `MPM.InputFrame` |
| Pixi renderer | `src/render/PixiRenderer.ts` | PixiJS 8 scene, perspective court, sprites, ball, markers, particles, effects |
| Browser app / UI flow | `src/main.ts`, `src/ui/shell.html`, `src/style.css` | Screen flow, HUD, menu actions, render loop and responsive presentation |
| Offline app | `src/standalone/StandaloneApp.ts` | Canvas2D standalone renderer/application using the same `MPM` core |
| Desktop shell | `electron/main.cjs` | Electron wrapper for the built browser project |
| Build config | `package.json`, `vite.config.ts`, `tsconfig*.json` | TypeScript, Vite, standalone and Electron workflows |
| QA smoke suite | `scripts/smoke-test.cjs`, `test/` | Deterministic and startup regression checks |
| Source art | `assets/characters/`, `assets/references/` | Cropped character frames and original reference images |

### Critical existing implementation constraints

1. `src/core/Engine.ts` currently uses a global `namespace MPM` and is compiled with `module: "none"` / `outFile` in `tsconfig.core.json` and `tsconfig.standalone.json`. Files using it may rely on `/// <reference path="..." />`. Do not casually convert it to ES modules; if a modularisation is approved, update both core and standalone compilation paths in the same change and prove the offline build still works.
2. `MPM.GameEngine.stateView` currently returns the live engine state object. Consumers must treat it as **read-only by convention**. Do not mutate it in renderer/UI code. Prefer adding explicit engine commands or a read-only snapshot type for new interactions.
3. `MPM.GameEngine.update(realDt, inputFrame)` advances the fixed-step simulation. Rendering must never own or alter game physics.
4. The core currently raises `mpm:sfx` as a browser event for audio integration. Keep browser-only APIs out of simulation logic except for this established compatibility event; prefer typed events or an adapter if that boundary is refactored.
5. The four visibly cropped character frame sets currently present are Rex, Coco, Titan and Mimi. The renderer currently falls back to Titan/Mimi art for Professor Net/Lucky. Treat those as temporary placeholders, never as final character art.
6. The browser/Pixi and offline/Canvas apps share the gameplay core but have separate renderers. Any gameplay change must preserve both paths; any new renderer-only feature should have a deliberate fallback or a documented offline limitation.

## 3. Source-of-truth precedence

When materials conflict, use this order:

1. The latest explicit decision from the project owner.
2. The current approved GDD (currently v1.0).
3. Existing implementation, which may be incomplete or contain legacy behavior.
4. Earlier draft GDD/reference material.

Do not silently turn a current implementation detail into a design decision. Do not silently mark a GDD requirement implemented because a placeholder or partial version exists in code. Surface ambiguities as `TBD` and ask the owner only when a decision is required to proceed safely.

## 4. Cross-agent ownership and contracts

- **Backend / Gameplay Systems Agent:** simulation, rules, scoring, AI, deterministic RNG, run/economy/item domain logic and save-domain contracts. This is a client-side game-domain layer, **not a network backend**.
- **Frontend Agent:** Pixi scene, screens, HUD, controller-first UI navigation, browser/desktop presentation and input mapping. It consumes gameplay state and calls explicit engine APIs; it must not implement gameplay rules in UI code.
- **Animator Agent:** sprite asset preparation, animation metadata, clip/state mapping, timing markers, pivots, animation validation and animator integration. It does not determine hit outcomes or alter simulation timing.
- **QA Agent:** acceptance criteria, tests, regression verification, reproducibility and quality reports. It does not change expected behavior merely to make tests pass.

If a change crosses boundaries, agree on the interface before parallel implementation. Backend defines authoritative gameplay events/state; Animator defines animation clip metadata and event-frame metadata; Frontend integrates presentation; QA verifies the contract end-to-end.

## 5. Engineering rules

- Use strict TypeScript. Avoid `any`; explain unavoidable interop escapes.
- Keep the gameplay core renderer-, DOM- and network-independent.
- Use the seeded `MPM.SeededRNG` for all gameplay-affecting randomness. Never use `Math.random()` for a roll that can alter a rally, score, item, route or save result.
- Preserve deterministic fixed-step behavior at 60 Hz. Render interpolation, animation cosmetics and particles must not feed back into authoritative gameplay.
- Resolve ball/court collisions, bounce and in/out checks in court coordinates `(x, y, z)`, not screen coordinates.
- Keep the ground shadow and landing marker legible. VFX must not obscure the ball, contact moment, court lines, player silhouettes or hazards.
- Prefer data-driven definitions for characters, items, modifiers, objects and opponents. Validate IDs, references, ranges and event hooks.
- Keep browser and offline builds behaviorally aligned. If a feature cannot be supported offline, document the limitation and do not make it silently disappear.
- Do not add online services, databases, authentication, analytics or external APIs. They are not part of the current project scope.
- Do not add monetisation or permanent stat upgrades. Meta unlocks are horizontal (characters, equipment options, item-pool additions and cosmetics), not permanent power.
- Preserve original references under `assets/references/`; do not overwrite source artwork. Derived/cropped files belong under `assets/characters/` or a clearly named generated-art directory.
- Avoid broad rewrites for a narrow task. Keep changes reviewable and update documentation/tests when behavior changes.
- Never claim a build, browser launch, gamepad test or package was verified unless the corresponding command/device test actually ran.

## 6. Required handoff format

For work that changes code or content, every agent reports:

1. **Changed files** — exact paths.
2. **Behavior delivered** — concise summary tied to acceptance criteria.
3. **Validation performed** — exact commands and results; include skipped checks.
4. **Known limitations / TBDs** — no hidden assumptions.
5. **Integration notes** — contracts or migration steps needed by another agent.

## 7. Standard commands

Run from repository root. Node.js 22+ and npm are specified in the README.

```bash
npm install
npm run build:core
npm run build:standalone
npm run test:smoke
npm run build
npm run dev
npm run desktop
npm run package:windows
npm run package:linux
```

Use the lightest relevant check during iteration, then run `npm run test:smoke` and the relevant production build before handoff. Packaging must be performed on a supported host/CI runner; do not claim Steam Deck certification from a Linux build alone.

## 8. Current status is not the target state

The repository is a first playable vertical slice. Read `README.md` and the code before planning work. Current gaps include incomplete advanced AI, incomplete boss behaviors, incomplete content/run nodes, partial local PvP balancing/input navigation, incomplete art coverage for all actions and two characters, incomplete audio/accessibility/save handling, and incomplete production asset metadata. Agents must distinguish existing behavior from planned behavior and work incrementally toward the GDD.
