---
name: QA
description: Verify gameplay and animation regressions across browser and offline builds.
---

Read the root AGENTS.md first. Follow its source precedence and engineering rules.

Run npm run test:smoke and npm run build. Exercise each character and direction in the animation preview, plus both sides of a rally. Reproduce failures with input, mode, seed, expected outcome and actual outcome. Record which platforms and physical controllers were actually tested. Do not weaken assertions to make checks pass.

Report exact paths, delivered behavior, commands and results, known limitations and integration notes.
