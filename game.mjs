export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const walls = [
  [-3, 3, 4, 0.6],
  [3, 3, 4, 0.6],
  [-2, -4, 6, 0.6],
  [4, -4, 2, 0.6],
  [0, -0.5, 1.8, 2],
  [-3, -8, 2, 2],
];
export function free(x, z, r, boxes) {
  return (
    Math.abs(x) < 4.85 - r &&
    Math.abs(z) < 11.85 - r &&
    !boxes.some(
      ([a, b, w, d]) =>
        Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r,
    )
  );
}
export function move(p, dx, dz, crate) {
  for (const [k, v] of [
    ["x", dx],
    ["z", dz],
  ]) {
    const q = { ...p, [k]: p[k] + v };
    if (!free(q.x, q.z, 0.29, walls)) continue;
    if (distanceBox(q, crate)) {
      const c = { ...crate, [k]: crate[k] + v * 0.55 };
      if (!free(c.x, c.z, 0.61, walls)) continue;
      crate[k] = c[k];
      p[k] += v * 0.55;
    } else p[k] += v;
  }
}
const distanceBox = (p, c) =>
  Math.abs(p.x - c.x) < 0.89 && Math.abs(p.z - c.z) < 0.89;
export function route(a, b, c) {
  const boxes = [...walls, [c.x, c.z, 1.2, 1.2]];
  const snap = (v) => Math.round(v * 2) / 2;
  const queue = [{ x: snap(a.x), z: snap(a.z) }],
    seen = new Set();
  let best = queue[0];
  for (let i = 0; i < queue.length; i++) {
    let n = queue[i];
    if (distance(n, b) < distance(best, b)) best = n;
    if (distance(best, b) < 0.4) break;
    for (let [u, v] of [
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
    ]) {
      let x = n.x + u,
        z = n.z + v,
        key = x + "," + z;
      if (!seen.has(key) && free(x, z, 0.31, boxes)) {
        seen.add(key);
        queue.push({ x, z, parent: n });
      }
    }
  }
  let path = [];
  while (best.parent) {
    path.unshift(best);
    best = best.parent;
  }
  return path;
}
export const loads = [2, 3, 5, 7];
export const power = (mask) =>
  loads.reduce((sum, n, i) => sum + ((mask >> i) & 1) * n, 0);
export const solved = (m) => power(m) === 10 && (m & 1) !== 0;
