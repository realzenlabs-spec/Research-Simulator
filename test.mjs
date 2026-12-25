import test from "node:test";
import assert from "node:assert/strict";
import { solved, move, route, free, walls } from "./game.mjs";
test("seal excludes alternate 10A solution", () =>
  assert.deepEqual(
    Array.from({ length: 16 }, (_, i) => i).filter(solved),
    [7],
  ));
test("crate stops at bulkhead", () => {
  let p = { x: -3, z: 6 },
    c = { x: -3, z: 5 };
  for (let i = 0; i < 100; i++) move(p, 0, -0.1, c);
  assert.ok(c.z > 3.9 && c.z < 4.1 && p.z > 4.78);
});
test("pursuer routes through both doors", () => {
  let path = route({ x: -2, z: -6 }, { x: 0, z: 9 }, { x: -3, z: 5 });
  assert.deepEqual([path.at(-1).x, path.at(-1).z], [0, 9]);
  assert.ok(path.every((q) => free(q.x, q.z, 0.31, walls)));
});
import { bulkhead } from "./src/physics.ts";
import { Observer, checkpoint } from "./src/director.ts";
test("motor opens and settles without losing hinge", () => {
  const step = bulkhead();
  assert.equal(step(0.05, false).pass, false);
  for (let i = 0; i < 60; i++) step(0.05, true);
  const leaf = step(0.05, true);
  assert.ok(leaf.pass && Math.abs(leaf.yaw - 1.47) < 0.02);
  assert.ok(Math.abs(Math.hypot(leaf.x + 0.98, leaf.z - 3) - 0.98) < 0.02);
});
test("wall occludes sight but sprint noise draws investigation", () => {
  const ai = new Observer(),
    e = { x: -1, z: -5 },
    p = { x: -1, z: -2 },
    c = { x: -3, z: 5 };
  ai.tick(e, p, c, 10, 0.016, true, 0);
  assert.equal(ai.state, "patrol");
  ai.tick(e, p, c, 11, 0.016, true, 5);
  assert.equal(ai.state, "investigate");
});
test("invalid local checkpoint is ignored", () => {
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: () =>
        JSON.stringify({ stage: "__proto__", open: true, research: false }),
    },
    configurable: true,
  });
  assert.equal(checkpoint(), null);
});
