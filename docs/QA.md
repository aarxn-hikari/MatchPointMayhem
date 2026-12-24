# Rally Lab • integration and QA

## Royal Court update • December 23

Both gamepads now move and aim with the left stick. D-pad left and right page through controls, gear and skills. Start pauses. Keyboard aiming remains separate. Active controls light up. During a swing, the shoulder direction is locked at preparation. Retreat uses the opposite view. Line officials stay low between calls and the umpire chair gets a point indicator. The chair sprite remains part of the stadium background. Player cells now preserve the original artwork at 160 px including padding. Some poses still share art, particularly Mimi’s overhead extension. This is not a full redraw.

Repack using `node scripts/pack-players.cjs` with sharp available to Node and PNG files in assets/masters. It trims the toss props, aligns racket hands and writes six WebP sheets. Stadium cells remain 96 px. Keep the atlas viewer and both renderers aligned. Rebuild before testing. The offline game now weighs 6.32 MiB.

Passed `npm run typecheck`, `npm run test:smoke` (28 regression cases), `npm run build`, `node scripts/browser-regression.cjs`, `node scripts/court-check.cjs` and `node scripts/bench.cjs`. The court check uses a simulated pad and four injected court objects at 1920 × 1080 in both renderers. The benchmark at 1366 × 768 sampled 144 and 106 callbacks per second respectively for Pixi and Canvas, p95 7.3 and 7.4 ms. Short samples under headless Brave can vary. No physical pad or native package test.

### Integration paths

- `src/main.ts`
- `src/input/InputManager.ts`
- `src/input/Session.ts`
- `src/render/Motion.ts`
- `src/render/PixiRenderer.ts`
- `src/standalone/StandaloneApp.ts`
- `src/core/Engine.ts`
- `src/style.css`
- `src/ui/shell.html`
- `index.html`
- `scripts/pack-players.cjs`
- `scripts/regression-test.cjs`
- `scripts/browser-regression.cjs`
- `scripts/build-standalone.cjs`
- `scripts/court-check.cjs`
- `assets/animations/preview.html`
- `assets/animations/rex.webp`
- `assets/animations/coco.webp`
- `assets/animations/titan.webp`
- `assets/animations/mimi.webp`
- `assets/animations/professor.webp`
- `assets/animations/lucky.webp`
- `offline/Mayhem-Animated.html`
- `offline/Animation-Room.html`
- `README.md`
- `AGENTS.md`
- `docs/QA.md`

## Earlier Rally Lab results

### Critical bugs
A legal first bounce followed by a ball leaving the court now counts for the hitter. Net and wide shots score once. Point transitions clear stale controls and prevent extra Hype. Service side resets after odd-length games. Tiebreak service rotates and victory needs a two-point lead. A full charm inventory requires an explicit trade. The Pixi menu waits for initialization before accepting clicks.

## Gameplay and backend
The gameplay specialist worked in `src/core/Engine.ts` on fixed-step input, charge, movement, stamina, dash, contextual volleys and smashes, aiming, projected landing, AI, challenge progress and local play. Keep authoritative contact in the simulation. Verify service changes after deuce and play through the tiebreak on both sides.

Integration added `src/core/Tour.ts` and `src/input/TourUI.ts`. Three circuits each have six matches. Between matches, spend coins, replace gear, reroll once or bank a reward and choose a seeded route. Non-boss matches require two sets, bosses three. Provisional balance rules include a deduction of up to five coins for continuing past a regular defeat and ending the run if a boss rematch is declined. Recheck these with playtesters. Special below full Hype can use a consumable.

## Frontend
The frontend specialist unified keyboard and controller navigation in `src/input/InputManager.ts` and `src/input/Session.ts`. Both `src/main.ts` and `src/standalone/StandaloneApp.ts` use that session. With one pad in local play the keyboard controls P1 and the pad controls P2. With two pads, each player gets one. Keyboard bindings and progression use browser storage. Check settings, high contrast, reduced motion, training speed and controller recovery. Keep `index.html` and `src/ui/shell.html` in sync with `src/style.css`.

## Animation
The animation specialist updated `src/render/Motion.ts`, `src/render/PixiRenderer.ts` and the standalone renderer. Landing cues, shadows, crowd motion, dash trails, impact effects and celebrations use shared timing. The existing six atlases supply two views and eight four-frame clips per character. Movement and shot variations reuse poses. This is not a unique new hand-drawn sequence for every combination. Check motion at near and far baselines and ensure effects leave the ball visible.

## QA and reproduction
From the repository root with Node 22.12+ and npm, run

```sh
npm ci
npm run typecheck
npm run test:smoke
npm run build
npm run preview
```

Open the preview URL for PixiJS or open `dist/match-point-mayhem-offline.html` directly. Development uses `npm run dev`. Both TypeScript builds include shared namespace files in dependency order via `tsconfig.core.json` and `tsconfig.standalone.json`. Vite warns about the classic core script copied from public and future native config loading. Both builds ran. The test environment installed cached dependencies with lifecycle scripts disabled.

The QA specialist added `scripts/regression-test.cjs` and `scripts/browser-regression.cjs`. Typecheck, smoke, animation checks, 28 of 28 regression cases and production builds passed. Browser checks found 384 distinct player masks and 16 stadium masks. Synthetic gamepad navigation, pause, disconnect and reconnect passed in the offline edition. Mask counts do not measure artistic quality.

Optional browser probes require Playwright available to Node. Install locally with `npm install --no-save --package-lock=false playwright` and set BROWSER_PATH to a Chromium executable or run `npx playwright install chromium`. Then run

```sh
node scripts/browser-regression.cjs
node scripts/bench.cjs
```

The second probe serves the production bundle locally, starts a tour, serves with J and moves with D. It injects a match victory after sampling to exercise reward selection and route entry in both editions. This bypasses the rest of the match.

## Performance
Headless Brave on Windows, 1366 × 768 viewport, 100 requestAnimationFrame intervals per edition during a rally, software WebGL allowed. Observed approximately 144 callbacks/s for Pixi and 140 for Canvas, with 7.1 ms p95 in both. The simulation runs at 60 Hz. These short callback samples do not establish sustained GPU throughput, input latency or Steam Deck performance. The earlier offline file was about 3.30 MiB.

## Remaining work
Real two-pad sessions, complete tour endurance, difficulty tuning, the 70-item target, adaptive AI, bespoke boss phases, manual fault and let rules, mid-run save recovery and gamepad remapping need further work or validation. No Windows or Linux package was certified. The cached Electron binary differed from the pinned 45.8.2. Run `npm run desktop` with the pinned binary and use `npm run package:windows` or `npm run package:linux` on the target host. Validate sleep, reconnect and frame pacing on a physical Steam Deck before distribution.
