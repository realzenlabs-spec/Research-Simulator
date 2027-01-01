# RealZenLabs Research Simulator — Project Contract

## Canonical engine decision

**Decision:** PlayCanvas is the canonical engine for this project.
**Decision date:** 2027-01-01
**Target:** A playable browser-based research simulator, not an escape-only vertical slice.

## Repository source of truth

- The canonical development line is `main` in this repository.
- `feature/ouroboros-sector-07` is reference material only until its work is deliberately selected and integrated.
- Do not claim that the documented Three.js/world2 runtime exists. It is not present in the connected repository.
- Do not merge `feature/ouroboros-sector-07` blindly. It is an unfinished PlayCanvas escape slice, not the full Research Simulator.

## Runtime contract

- Engine: PlayCanvas 2.x.
- Build tool: Vite.
- Player target: browser desktop first, with responsive support later.
- Player perspective: first-person Dr. Pigeon.
- Player-facing language: English.
- Main scope: explorable island and Main Laboratory, research and experiment loops, scanner/inventory, NPCs and missions, economy/company systems, audio, save/load, QA, and deployment.

## Quality gates

Before expanding gameplay systems:

1. Obtain a real checkout of the selected source line.
2. Run a clean dependency install.
3. Run the repository build.
4. Run available unit/type checks.
5. Run a headed-browser smoke test for boot, entry, movement, collision, interaction, and a representative gameplay slice.
6. Record blockers and evidence before claiming progress.

## Current baseline

The current `main` branch is a minimal PlayCanvas corridor prototype with pointer lock, lights, and WASD movement. It is a foundation, not a completed game system.

## Integration rule

If work from `feature/ouroboros-sector-07` is reused, use an explicit rebase or selective cherry-pick, then rerun install, build, checks, and headed-browser smoke. Preserve checkpoints and do not overwrite unfinished work without reviewing the diff.
