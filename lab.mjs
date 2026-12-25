import * as pc from "playcanvas";
import { walls } from "./game.mjs";
export async function lab() {
  const canvas = document.querySelector("canvas");
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions: { antialias: true },
  });
  app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio, 1.5);
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);
  window.addEventListener("resize", () => app.resizeCanvas());
  app.scene.ambientLight = new pc.Color(0.21, 0.26, 0.29);
  function entity(x, y, z, parent = app.root) {
    const e = new pc.Entity();
    parent.addChild(e);
    e.setLocalPosition(x, y, z);
    return e;
  }
  function mat(hex, glow = false) {
    const m = new pc.StandardMaterial();
    m.diffuse.fromString("#" + hex);
    if (glow) m.emissive.copy(m.diffuse);
    m.gloss = 0.38;
    m.update();
    return m;
  }
  const dark = mat("20292b"),
    steel = mat("596365"),
    yellow = mat("dc9135"),
    red = mat("a33323"),
    white = mat("d4fffb", true),
    amber = mat("ff631e", true),
    green = mat("60ffe0", true);
  const maps = await Promise.all(
    ["diff", "nor_gl", "rough"].map(
      (name) =>
        new Promise((resolve, reject) =>
          app.assets.loadFromUrl("/" + name + ".jpg", "texture", (err, a) =>
            err ? reject(err) : resolve(a.resource),
          ),
        ),
    ),
  );
  function concrete(u, v) {
    const m = mat("989994");
    [m.diffuseMap, m.normalMap, m.glossMap] = maps;
    for (let key of ["diffuse", "normal", "gloss"])
      m[key + "MapTiling"].set(u, v);
    m.glossInvert = true;
    m.glossMapChannel = "r";
    m.gloss = 1;
    m.update();
    return m;
  }
  function box(x, y, z, w, h, d, m = steel, parent, type = "box") {
    let e = entity(x, y, z, parent);
    e.addComponent("render", { type });
    e.render.meshInstances[0].material = m;
    e.setLocalScale(w, h, d);
    return e;
  }
  function sign(x, y, z, w, str, color = "#ffc16f") {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 128;
    let g = c.getContext("2d");
    g.fillStyle = "#10191a";
    g.fillRect(0, 0, 768, 128);
    g.fillStyle = color;
    g.font = "bold 86px monospace";
    g.textAlign = "center";
    g.fillText(str, 384, 95, 732);
    const t = new pc.Texture(app.graphicsDevice, { width: 768, height: 128 });
    t.setSource(c);
    let m = mat("ffffff");
    m.useLighting = false;
    m.emissiveMap = t;
    m.emissive.set(1, 1, 1);
    m.update();
    box(x, y, z, w, w / 6, 0.015, m);
  }
  function light(x, y, z, color, range, intensity) {
    let e = entity(x, y, z);
    e.addComponent("light", {
      type: "omni",
      color: new pc.Color().fromString("#" + color),
      range,
      intensity,
    });
    return e.light;
  }
  app.scene.fog.type = pc.FOG_EXP2;
  app.scene.fog.density = 0.037;
  app.scene.fog.color.set(0.105, 0.15, 0.16);
  const cam = entity(0, 1.6, 10);
  cam.addComponent("camera", { fov: 69, nearClip: 0.035, farClip: 45 });
  const lamp = entity(0.12, -0.2, 0, cam);
  lamp.addComponent("light", {
    type: "spot",
    range: 15,
    intensity: 2.1,
    innerConeAngle: 12,
    outerConeAngle: 33,
    castShadows: true,
    shadowResolution: 1024,
    shadowBias: 0.2,
    normalOffsetBias: 0.025,
  });
  lamp.setLocalEulerAngles(-90, 0, 0);
  const floor = concrete(4, 9),
    wall = concrete(1, 1);
  box(0, -0.1, 0, 10, 0.2, 24, floor);
  box(0, 3.65, 0, 10, 0.2, 24, floor);
  for (let s of [-1, 1]) {
    box(0, 1.8, 12 * s, 10, 3.6, 0.3, wall);
    for (let z = -11; z < 12; z += 2) {
      box(s * 5, 1.8, z, 0.3, 3.6, 1.98, wall);
      box(s * 4.8, 0.98, z, 0.13, 0.14, 2, yellow);
      box(s * 4.79, 0.15, z, 0.15, 0.3, 2, dark);
      box(s * 4.71, 1.8, z - 1, 0.2, 3.6, 0.1);
    }
    for (let i = 0; i < 4; i++)
      box(
        s * (1.25 + i * 0.26),
        3.24,
        0,
        0.17,
        24,
        0.17,
        i === 1 ? red : steel,
        undefined,
        "cylinder",
      ).setEulerAngles(90, 0, 0);
    for (let z = -11; z < 12; z += 2)
      box(s * 0.73, 0.006, z, 0.055, 0.01, 1.55, yellow);
  }
  for (let z = -10; z <= 10; z += 4) {
    box(0, 3.4, z, 10, 0.23, 0.18, dark);
    box(0, 3.16, z, 1.75, 0.19, 0.48, dark);
    for (let a of [-0.1, 0.1])
      box(0, 3.05, z + a, 1.54, 0.04, 0.075, z === -6 ? amber : white);
    light(
      0,
      2.73,
      z,
      z === -6 ? "ff4018" : "a2e2ec",
      5,
      z === 10 ? 0.38 : 1.25,
    );
  }
  for (let [x, z, w, d] of walls) {
    const h = d < 1 ? 3.55 : 1.14;
    box(x, h / 2, z, w, h, d, wall);
    box(x, h * 0.74, z, w + 0.02, 0.14, d + 0.02, steel);
    box(x, 0.15, z, w + 0.03, 0.3, d + 0.03, dark);
    if (d < 1)
      for (let s of [-1, 1])
        box(x + s * (w / 2 - 0.08), 1.75, z, 0.16, 3.5, d + 0.07, dark);
  }
  for (let [x, z] of [
    [0, 3],
    [2, -4],
  ]) {
    box(x, 3, z, 2, 0.99, 0.6, dark);
    box(x, 2.5, z, 1.8, 0.04, 0.3, amber);
    sign(x, 2.92, z + 0.32, 1.86, z === 3 ? "07 / POWER" : "LIFT  ↑");
  }
  sign(-3, 2.88, 3.82, 2.8, "A  /  K7");
  sign(3, 1.85, 3.32, 3.42, "RECEPTION", "#9fc7c6");
  const crate = entity(-3, 0, 5);
  box(0, 0.6, 0, 1.2, 1.2, 1.2, steel, crate);
  for (let i of [-0.49, 0.49]) {
    box(i, 0.6, 0, 0.09, 1.23, 1.23, dark, crate);
    box(0, 0.6 + i, 0, 1.24, 0.08, 1.24, yellow, crate);
  }
  const cell = entity(-2, 0, 3.56);
  box(0, 0.75, 0, 0.105, 0.32, 0.105, green, cell, "cylinder");
  for (let y of [0.58, 0.92])
    box(0, y, 0, 0.12, 0.08, 0.12, steel, cell, "cylinder");
  light(-2, 0.8, 3.8, "25ffbd", 2, 2);
  box(3, 1.3, -3.55, 1.6, 2.6, 0.3, dark);
  sign(3, 2.15, -3.38, 1.5, "GRID / 10 A");
  for (let i = 0; i < 4; i++)
    box(2.55 + i * 0.3, 1.4, -3.34, 0.17, 0.36, 0.18, amber);
  light(3, 1.6, -3, "ff8022", 3, 1.6);
  const door = box(0, 1.45, -11.65, 2.8, 2.9, 0.3, steel);
  sign(0, 3.14, -11.47, 2.8, "↑  SURFACE");
  light(0, 2, -10, "55ffcb", 4, 1);

  const gate = entity(0, 1.24, 3);
  box(0, 0, 0, 1.96, 2.46, 0.11, steel, gate);
  for (const side of [-1, 1]) {
    box(0, 0, 0.065 * side, 1.72, 2.23, 0.04, dark, gate);
    box(0, 0.4, 0.092 * side, 1.29, 0.44, 0.03, steel, gate);
    for (let i = 0; i < 8; i++)
      box(0, 0.22 + i * 0.05, 0.12 * side, 1.19, 0.021, 0.04, dark, gate);
    box(0.71, -0.14, 0.14 * side, 0.055, 0.42, 0.086, yellow, gate);
    box(0, -0.82, 0.096 * side, 1.66, 0.045, 0.04, amber, gate);
  }
  const logo = await new Promise((ok, no) =>
    app.assets.loadFromUrl("/orbit.png", "texture", (err, a) =>
      err ? no(err) : ok(a.resource),
    ),
  );
  const mark = mat("ffffff");
  mark.diffuseMap = logo;
  mark.update();
  box(-2, 0.4, 3.58, 0.85, 0.08, 0.51, steel);
  box(-2, 0.5, 3.56, 0.36, 0.1, 0.24, dark);
  box(3, 1.22, 3.33, 1.15, 0.767, 0.02, mark);
  box(3, 0.84, 3.89, 2.8, 0.09, 1.06, steel);
  for (let x of [1.7, 4.3]) box(x, 0.4, 3.9, 0.09, 0.8, 0.87, dark);
  const torch = entity(2.14, 0.99, 4.19);
  box(0, 0, 0, 0.105, 0.42, 0.105, steel, torch, "cylinder").setEulerAngles(
    0,
    0,
    90,
  );
  box(-0.2, 0, 0, 0.16, 0.14, 0.16, white, torch, "cylinder").setEulerAngles(
    0,
    0,
    90,
  );
  sign(2.12, 0.78, 4.43, 1.17, "TORCH");
  const sample = mat("70adae");
  sample.opacity = 0.48;
  sample.blendType = pc.BLEND_NORMAL;
  sample.update();
  for (let i = 0; i < 8; i++) {
    const x = 3.3 + i * 0.11;
    box(x, 1, 4.13, 0.087, 0.215, 0.087, sample, undefined, "cylinder");
    box(x, 1.118, 4.13, 0.074, 0.04, 0.074, steel, undefined, "cylinder");
    box(x, 0.99, 4.13, 0.091, 0.092, 0.091, white, undefined, "cylinder");
    box(x, 0.99, 4.18, 0.066, 0.044, 0.003, mark);
  }
  for (let i = 0; i < 3; i++) {
    let x = -4.22 + i * 0.86;
    box(x, 1.29, 3.55, 0.8, 2.58, 0.4, steel);
    box(x, 1.29, 3.77, 0.74, 2.47, 0.04, dark);
    for (let j = 0; j < 6; j++)
      box(x, 2.05 + 0.046 * j, 3.8, 0.53, 0.016, 0.045, steel);
    box(x + 0.23, 1.22, 3.82, 0.06, 0.28, 0.09, steel);
  }
  for (let z of [-10, -2, 6]) {
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        box(
          side * 4.56,
          2.45 + j * 0.17,
          z,
          0.11,
          7.96,
          0.11,
          j === 0 ? red : dark,
          undefined,
          "cylinder",
        ).setEulerAngles(90, 0, 0);
      for (let j = -3; j < 4; j += 2)
        box(side * 4.57, 2.7, z + j, 0.21, 0.83, 0.07, steel);
    }
  }
  const held = entity(0.29, -0.23, -0.53, cam);
  box(0, 0, 0, 0.05, 0.21, 0.05, green, held, "cylinder").setEulerAngles(
    0,
    0,
    -24,
  );
  held.enabled = false;
  for (let j = 0; j < 13; j++)
    box(
      -0.92 + j * 0.15,
      0.011,
      3.39,
      0.075,
      0.01,
      0.24,
      yellow,
    ).setEulerAngles(0, -24, 0);
  const alarm = light(1, 2, 2, "ff391b", 4, 1);
  const asset = await new Promise((ok, no) =>
    app.assets.loadFromUrl("/crew.glb", "container", (err, a) =>
      err ? no(err) : ok(a.resource),
    ),
  );
  function person(x, z, cloth) {
    const root = entity(x, 0, z);
    const body = asset.instantiateRenderEntity();
    root.addChild(body);
    body.setLocalScale(1.15, 1.15, 1.15);
    for (let r of body.findComponents("render"))
      for (let mesh of r.meshInstances) mesh.material = cloth;
    body.addComponent("anim", { activate: true });
    body.anim.assignAnimation("walk", asset.animations[0].resource);
    return { root, body };
  }
  const enemy = person(-2, -6, mat("191c21")),
    reed = person(2.7, 6, mat("657776"));
  app.start();
  return {
    app,
    canvas,
    cam,
    enemy,
    cell,
    crate,
    door,
    gate,
    torch,
    held,
    alarm,
    reed,
    lamp,
  };
}
