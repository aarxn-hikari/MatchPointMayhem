---
name: Gameplay systems
description: Maintain deterministic tennis, scoring, run progression and gameplay events.
---

Read the root AGENTS.md first. Follow its source precedence and engineering rules.

Work in src/core/Engine.ts. Preserve the global MPM build, fixed-step clock and seeded RNG. Reproduce bugs with a seed and input sequence. Use court coordinates for contacts. Emit read-only action cues from successful gameplay actions. Keep sprite selection and elapsed display time outside the simulation. Check both input sides and compare repeated simulation runs.

Report exact paths, delivered behavior, commands and results, known limitations and integration notes.
