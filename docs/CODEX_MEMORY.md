# Codex Project Memory

Last updated: 2026-12-30

## Canonical runtime

- Real Zenlabs uses Vite, Three.js, Rapier 3D and modern JavaScript.
- Player camera remains first-person Dr. Pigeon. Third-person camera is not part of the project contract.
- Core systems remain in `src/core`, `src/engine`, `src/input`, `src/camera`, `src/player`, `src/ui`, `src/save` and `src/assets`.
- The new small open-world runtime is canonical in `src/world2/world-root.js` and `src/world2/asset-kit.js`.
- The new world data is canonical in `data/world2/world-layout.json`.
- `Game` imports `src/world2/world-root.js`. The previous `src/world` and old location builder files are legacy references and must not be used for new world content.

## World scope

- One full-glass headquarters facility plus seven nearby locations.
- Locations are streamed from the new layout and use location-specific palettes, signs, lighting and geometry.
- Rapier static colliders are tracked per mesh so streamed location colliders can be attached after loading.
- Verified CC0 Mint laboratory GLBs and ambientCG PBR maps are used through the Blender/runtime asset pipeline. Provenance and SHA-256 values stay in `ASSET_MANIFEST.md`, `ASSET_CREDITS.md` and `data/asset-manifest.json`.

## Validation

- `npm run lint` passed after the world2 change.
- `npm run build` is expected to pass with the existing large-bundle warning. Runtime browser validation should use headed Chromium at 1600x900 with GPU and WebGL2 enabled.
- Browser automation in the 2026-12-30 session loaded the title screen and main location. Enter/movement automation stalled in the local WebGL environment, so a full interactive smoke result must not be claimed without a fresh headed-browser run.

## Next continuation

1. Run a fresh headed GPU browser smoke for title, entry, WASD, collision, interaction and at least three campus viewpoints.
2. Confirm streamed GLB props appear at one interior and one exterior location.
3. Keep English player-facing text and preserve the first-person camera contract.
