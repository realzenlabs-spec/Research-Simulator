# RealZenLabs Research Simulator — First Verified Playable Slice

Date: 2027-01-01
Status: Proposed for approval
Canonical engine: PlayCanvas + Vite
Source line: `main`

## Intent

Turn the current corridor prototype into a trustworthy first gameplay foundation for the browser-based RealZenLabs Research Simulator. The purpose of this slice is not to make the whole island. It is to prove that the project can support correct player movement, real collision, a laboratory space, a meaningful interaction, and repeatable validation without hiding failures.

## Current state

The current `main` branch contains a single compressed `src/main.js` file with a PlayCanvas app, corridor boxes, lights, pointer lock, WASD/Shift movement, and camera-boundary clamping. It has no lockfile, test file, type-check, browser-smoke runner, collision components, interaction system, or asset/configuration tree.

## Approaches considered

### A — Refactor the existing main line (selected)

Keep the working PlayCanvas/Vite entry point, split the monolith into small modules, add a testable collision layer, create one laboratory room, add one interactable device, and establish build/smoke evidence.

Tradeoff: the first slice is deliberately modest, but it preserves working code and gives every later feature a stable foundation.

### B — Selectively import Ouroboros pieces

Bring over only useful tests, Playwright setup, or physics code from `feature/ouroboros-sector-07`.

Tradeoff: this may improve validation speed, but the branch is an unfinished escape slice with unrelated story and scene assumptions. It is reference material, not a drop-in base.

### C — Rewrite the PlayCanvas runtime

Start a clean scene/runtime architecture and rebuild the corridor from scratch.

Tradeoff: maximum structural control, but it discards the current working entry point and increases the chance of another attractive but unverified prototype.

**Selected approach:** A. It best matches the request to inspect and improve the existing game while minimizing unnecessary reset work.

## Goals

1. Make dependency resolution reproducible by generating and committing a lockfile during the first real checkout.
2. Split `src/main.js` into clear modules for app setup, input, player movement, collision, scene construction, and interaction.
3. Replace camera-boundary clamping with explicit wall/floor collision against the lab geometry.
4. Build one visually clear Main Laboratory room using PlayCanvas primitives first; no low-quality placeholder asset dump.
5. Add one interactive research device with a visible state change and English player-facing text.
6. Add a minimal automated smoke path that proves boot, entry, movement, collision, interaction, and clean reload.
7. Record build, test, and smoke evidence before claiming the slice works.

## Non-goals for this slice

- Full island and all eight locations.
- 40 experiments.
- NPC dialogue, economy, save/load, admin mode, and final audio.
- Ouroboros story, enemy/pursuit systems, or a wholesale branch merge.
- Final art asset production or a complete branding pass.

## Anti-goals

- Do not add more procedural content to the monolithic file.
- Do not use camera clamps as a substitute for collision.
- Do not declare success from a screenshot alone.
- Do not import a large asset set before the gameplay foundation is verified.
- Do not claim a browser or build test that was not actually run.

## Implementation order

1. Obtain an accessible checkout of `main` and record the exact revision.
2. Run a clean dependency install and commit the generated lockfile if the checkout policy permits it.
3. Run `npm run build`; capture the real result and fix blockers before gameplay work.
4. Add a small test/smoke harness and make the boot path observable.
5. Extract modules from `src/main.js` without changing behavior.
6. Add explicit collision shapes for floor and walls; test movement against them.
7. Add one laboratory room layout with a clear spawn point and readable lighting.
8. Add one research device with an interaction prompt, state transition, and visible result.
9. Run build, tests, and headed-browser smoke again.
10. Review the diff and record remaining blockers before starting the next slice.

## Quality gates

The slice is complete only when all of these are evidenced:

- Clean install completes.
- Build completes.
- Tests pass.
- Browser smoke reaches the game, moves the player, stops at a wall, interacts with the device, and reloads without a page error.
- No floating or unreachable required object is observed.
- English UI text is readable.
- The result is recorded in project progress notes with the exact commands and outcomes.

## Approval needed

Approve this design before implementation begins. After approval, the next document will be the implementation plan, followed by code changes in small verified commits.
