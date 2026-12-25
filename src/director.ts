import { distance, route, walls } from "../game.mjs";
type Point = { x: number; z: number };
export type Stage =
  "dark" | "inspect" | "spare" | "carry" | "empty" | "wired" | "live";
export const task: Record<Stage, string> = {
  dark: "Pick up the torch • reception, right",
  inspect: "Open the bulkhead • inspect the grid beyond",
  spare: "Recover K7 • supply bay A by reception",
  carry: "Remove the burnt link • grid",
  empty: "Seat the K7 cartridge • grid",
  wired: "Balance the load • grid",
  live: "Reach the surface lift • past the grid",
};
export function checkpoint() {
  try {
    const s = JSON.parse(localStorage.getItem("ouro.v1") || "null");
    if (
      s &&
      Object.hasOwn(task, s.stage) &&
      typeof s.stage === "string" &&
      typeof s.open === "boolean" &&
      typeof s.research === "boolean"
    )
      return s as { stage: Stage; open: boolean; research: boolean };
  } catch {}
  return null;
}
export function save(stage: Stage, open: boolean, research: boolean) {
  try {
    localStorage.setItem("ouro.v1", JSON.stringify({ stage, open, research }));
  } catch {}
}
export class Observer {
  state = "idle";
  memory = 0;
  next = 0;
  path: Point[] = [];
  goal: Point = { x: 2, z: -6 };
  tick(
    e: Point,
    p: Point,
    c: Point,
    t: number,
    dt: number,
    lit: boolean,
    noise: number,
  ) {
    const d = distance(e, p);
    let visible = d < (lit ? 12 : 5);
    for (let i = 0; visible && i < d; i += 0.14) {
      const x = e.x + ((p.x - e.x) * i) / d,
        z = e.z + ((p.z - e.z) * i) / d;
      if (
        [...walls, [c.x, c.z, 1.2, 1.2]].some(
          ([a, b, w, h]) => Math.abs(a - x) < w / 2 && Math.abs(b - z) < h / 2,
        )
      )
        visible = false;
    }
    if (visible || d < noise) {
      this.memory = t + 3;
      this.goal = { ...p };
      this.state = visible ? "chase" : d < 4 ? "investigate" : "suspicious";
    } else if (t < this.memory) this.state = "hunt";
    else if (t < this.memory + 2) this.state = "search";
    else if (e.z > -4) this.state = "return";
    else this.state = "patrol";
    if (["return", "patrol"].includes(this.state))
      this.goal = { x: Math.sin(t * 0.4) * 3, z: -6 };
    if (t >= this.next) {
      this.path = route(e, this.goal, c);
      this.next = t + 0.33;
    }
    const q = this.path[0] || (visible ? p : e),
      r = distance(e, q),
      v = Math.min(r, dt * (this.state === "chase" ? 2.18 : 1.3));
    const facing = (Math.atan2(q.x - e.x, q.z - e.z) * 180) / Math.PI;
    if (r > 0.001) {
      e.x += ((q.x - e.x) * v) / r;
      e.z += ((q.z - e.z) * v) / r;
    }
    if (r <= v + 0.01) this.path.shift();
    return { facing, hit: visible && d < 0.81 };
  }
}
