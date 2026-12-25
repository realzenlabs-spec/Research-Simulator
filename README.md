# Escape from Reality V25 — Project Ouroboros

RealZenLabs Interactive • Sector 07 • vertical slice

Based on movement prototype 8c014ba. Use Node 26 and npm. Run npm ci, npm run check, npm test, npm run build and npm run browser. Browser tests require installed Google Chrome. For local play use npm run dev or npx vite preview after building. Open the loopback URL. No backend credentials required.

## Controls and walkthrough

WASD, mouse or drag, Shift sprint, C crouch, E interact, F torch, Tab inventory and Esc or P to pause. Touch controls include a left pad, right drag and toggles. LOW toggles crouching. Select Continue to load the story checkpoint at reception. Starting a new story overwrites the checkpoint. Research mode opens the door and disables pursuit. Open Molecules directly or access the grid in Research.

Recover the torch from reception on the right. Release the door and approach the grid behind the center island on the right. Inspect the panel, return to bay A for the K7 and bring it to the grid. Remove the damaged part, seat its replacement, then open the load controls. Keep the seal on and reach ten amps with 2, 3 and 5. Sprint through the opening near the panel and head left to the lift.

## Architecture

- src/main.js loads the game coordinator in main.mjs. It manages DOM menus, pointer and touch inputs, spatial Web Audio, checkpoints and the simulation update.
- lab.mjs creates the PlayCanvas world, lights, PBR surfaces and animated glTF instances. Art is still a prototype.
- game.mjs implements axis-resolved motion, crate pushing, breadth-first navigation and circuit rules.
- src/physics.ts isolates a fixed-step cannon-es motorized hinge. Player and prop collisions remain custom. The door uses a simplified blocking region.
- src/director.ts holds the objective sequence, checkpoint checks and Observer state machine. Perception samples sight lines and uses noise radii and short memory.
- src/viewer.ts loads on demand and projects 3D coordinates. Rotate by dragging and click two atoms for center distance. Atom radii are illustrative.
- test.mjs and browser.mjs exercise logic and the built application. See QA.md and ASSETS.md.

## Private staging plan

Keep the game on a separate Cloudflare Pages project using manual upload of dist only. Disable automatic production builds, use a nonproduction preview branch and restrict preview access before sharing. Confirm headers, GLB MIME type, cold loads, mobile audio and deep links on the preview. Do not connect the production domain. For a larger library consider versioned R2 assets behind the same origin. No Shopify theme changes, asset embeds or DNS changes are required. A future reward service would need authenticated server-side progression, replay prevention, rate limits and server-only signing keys before any rewards could be accepted.

