import { task, Observer, checkpoint, save } from "./src/director.ts";
import { bulkhead } from "./src/physics.ts";
const stepDoor = bulkhead(),
  ai = new Observer();
let stage = "dark",
  open = false,
  pass = false,
  research = false,
  lit = false,
  crouch = false,
  sprint = false,
  volume = 0.55,
  master,
  quote = "",
  until = 0;
import { lab } from "./lab.mjs";
import { move, distance, route, power, loads, solved } from "./game.mjs";
const $ = (s) => document.querySelector(s);
const screen = $("#screen"),
  hud = $("#hud"),
  hint = $("#hint"),
  touch = $("#touch");
const {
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
} = await lab();
let p = { x: 0, z: 10 },
  c = { x: -3, z: 5 },
  e = { x: -2, z: -6 },
  yaw = 0,
  pitch = 0,
  mode = "menu",
  has = false,
  live = false,
  mask = 0,
  time = 0,
  path = [],
  next = 0,
  walk = 0;
const mobile =
  matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
let keys = {},
  sx = 0,
  sz = 0,
  drag = null,
  ctx,
  source;
function sound() {
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);
  source = ctx.createPanner();
  source.panningModel = "HRTF";
  source.rolloffFactor = 1.7;
  source.connect(master);
  tone(48, Infinity, 0.026);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let h = 0;
  for (let i = 0; i < samples.length; i++) {
    h = 0.96 * h + 0.012 * (Math.random() - 0.5);
    samples[i] = h;
  }
  const vent = ctx.createBufferSource();
  vent.buffer = buffer;
  vent.loop = true;
  vent.connect(master);
  vent.start();
}
function tone(f, d, v = 0.1, out = master) {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = f;
  g.gain.value = v;
  o.connect(g).connect(out);
  o.start();
  if (isFinite(d)) {
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
    o.stop(ctx.currentTime + d);
  }
}
function play() {
  if (!ctx) sound();
  ctx.resume();
  mode = "play";
  if (!research) save(stage, open, research);
  screen.hidden = true;
  hud.hidden = false;
  $("#dot").hidden = false;
  touch.hidden = !mobile;
  if (!mobile) canvas.requestPointerLock?.()?.catch(() => {});
}
function modal(title, body, label, action) {
  document.exitPointerLock?.();
  touch.hidden = hud.hidden = $("#dot").hidden = true;
  hint.textContent = "";
  screen.hidden = false;
  keys = {};
  sx = sz = 0;
  screen.innerHTML =
    "<small>REALZENLABS　 /　 03:17</small><h1>" +
    title +
    "</h1><p>" +
    body +
    "</p><button>" +
    label +
    "</button>";
  screen.querySelector("button").onclick = action;
}
function option(label, fn) {
  let button = document.createElement("button");
  button.textContent = label;
  button.onclick = fn;
  screen.append(button);
}
function menu() {
  modal(
    "ESCAPE FROM<br>REALITY",
    "PROJECT OUROBOROS　 /　 V25<br>What if reality is the experiment?",
    "NEW STORY　 →",
    play,
  );
  screen.insertAdjacentHTML(
    "afterbegin",
    '<img class="brand" src="/orbit.png">',
  );
  const cp = checkpoint();
  if (cp)
    option("CONTINUE", () => {
      stage = cp.stage;
      open = cp.open;
      research = cp.research;
      has = stage === "wired" || stage === "live";
      lit = stage !== "dark";
      live = stage === "live";
      play();
    });
  option("RESEARCH", () => {
    research = true;
    open = true;
    stage = "inspect";
    lit = true;
    play();
  });
  option("MOLECULES", async () => {
    const { inspect } = await import("./src/viewer.ts");
    inspect(screen, menu);
  });
  option("SETTINGS", () => settings(menu));
  option("CREDITS", () =>
    modal(
      "CREDITS",
      "RealZenLabs Interactive<br>Cesium Man • Cesium, CC BY 4.0 • recolored<br>Concrete Floor 02 • Poly Haven, CC0<br>Science begins with curiosity. Reality begins with a question.",
      "RETURN",
      menu,
    ),
  );
}
function settings(back) {
  modal(
    "SETTINGS",
    "WASD move · Shift run · C crouch · E use · F torch · Tab inventory · Esc pause<br>Effects volume",
    "RETURN",
    back,
  );
  let range = document.createElement("input");
  range.type = "range";
  range.value = volume * 100;
  range.oninput = () => {
    volume = Number(range.value) / 100;
    if (master) master.gain.value = volume;
  };
  screen.append(range);
  for (let [i, n] of ["LOW", "MEDIUM", "HIGH", "ULTRA"].entries())
    option(n, () => {
      app.graphicsDevice.maxPixelRatio = [0.65, 1, 1.35, 2][i];
      app.resizeCanvas();
      lamp.light.shadowResolution = [256, 512, 1024, 2048][i];
      back();
    });
}
menu();
function panel(message = "") {
  mode = "panel";
  modal(
    "LIFT GRID",
    "Target 10 A. The 2 A seal must stay powered. Select circuits, then energize.<br><br><b>" +
      power(mask) +
      " A / 10 A</b>　" +
      message,
    "ENERGIZE",
    () => {
      if (!solved(mask)) {
        tone(90, 0.5);
        panel(mask & 1 ? "Load mismatch" : "Seal offline");
        return;
      }
      stage = "live";
      live = true;
      tone(220, 1);
      play();
    },
  );
  let row = document.createElement("div");
  for (let [i, n] of loads.entries()) {
    let b = document.createElement("button");
    b.textContent = n + " A";
    b.className = mask & (1 << i) ? "on" : "";
    b.onclick = () => {
      mask ^= 1 << i;
      tone(410, 0.1);
      panel();
    };
    row.append(b);
  }
  screen.insertBefore(row, screen.lastChild);
  let back = document.createElement("button");
  back.textContent = "BACK";
  back.onclick = play;
  row.append(back);
}
function near() {
  if (distance(p, { x: 2.14, z: 4.19 }) < 1.55)
    return research
      ? "Read the instrument log"
      : stage === "dark"
        ? "Take flashlight"
        : "Read the instrument log";
  if (distance(p, { x: 0, z: 3 }) < 1.65 && !open)
    return stage === "dark" ? "Find a light first" : "Release door";
  if (distance(p, { x: -2, z: 3.56 }) < 1.35 && p.z > 3.3 && stage === "spare")
    return "Carry K7";
  if (p.z > -3.7 && distance(p, { x: 3, z: -3.35 }) < 1.68)
    return research
      ? "Read grid record"
      : {
          inspect: "Inspect panel",
          spare: "K7 missing",
          carry: "Extract burnt link",
          empty: "Fit K7",
          wired: "Engage circuits",
        }[stage] || "";
  if (distance(p, reed.root.getPosition()) < 1.75) return "Talk to Reed";
  return "";
}
function say(line) {
  quote = line;
  until = time + 5;
}
function use() {
  if (mode !== "play") return;
  switch (near()) {
    case "Take flashlight":
      lit = true;
      stage = "inspect";
      say("REED  /  You came back. You said you wouldn’t.");
      break;
    case "Release door":
      open = true;
      tone(74, 0.95, 0.42);
      break;
    case "Inspect panel":
      stage = "spare";
      say("Link K7 melted. Spare in bay A.");
      break;
    case "Carry K7":
      stage = "carry";
      break;
    case "Extract burnt link":
      stage = "empty";
      break;
    case "Fit K7":
      stage = "wired";
      has = true;
      break;
    case "Engage circuits":
      panel();
      return;
    case "Talk to Reed":
      say("REED  /  I saw you leave in that lift at 03:16.");
      return;
    case "Read grid record":
      mode = "log";
      modal("ARCHIVE", "Loading structure…", "BACK", play);
      import("./src/viewer.ts").then(({ inspect }) => {
        if (mode === "log") inspect(screen, play);
      });
      return;
    case "Read the instrument log":
      mode = "log";
      modal(
        "LOG 07",
        "03:16  /  Subject left observation.<br>03:17  /  Same subject admitted. No return recorded.<br>Morgan: Which one remembers this room?",
        "CLOSE",
        play,
      );
      return;
    default:
      return;
  }
  tone(155, 0.18);
  if (!research) save(stage, open, research);
}
function inventory() {
  if (mode === "play") {
    mode = "bag";
    modal(
      "INVENTORY",
      (stage === "dark" ? "Empty" : "Inspection torch") +
        (["carry", "empty"].includes(stage) ? " • K7" : "") +
        "<br>" +
        task[stage],
      "CLOSE",
      play,
    );
  }
}
function pause() {
  if (mode === "play" || mode === "paused") {
    mode = "paused";
    modal("PAUSED", "Sector 07 • Containment", "RESUME", play);
    option("SETTINGS", () => settings(pause));
    option("MAIN MENU", () => location.reload());
  }
}
function end(win) {
  mode = "end";
  if (win)
    try {
      localStorage.removeItem("ouro.v1");
    } catch {}
  tone(win ? 550 : 55, 2, 0.3);
  modal(
    win ? "SURFACE" : "SIGNAL LOST",
    win
      ? "Lift sealed. You escaped in " + Math.ceil(time) + " seconds."
      : "The technician caught you. Run through the opening beside the grid.",
    "RETRY",
    () => location.reload(),
  );
}
window.onkeydown = (a) => {
  keys[a.code] = 1;
  if (!a.repeat) {
    if (a.code === "Tab") {
      a.preventDefault();
      inventory();
    }
    if (mode === "play" && a.code === "KeyF" && stage !== "dark") lit = !lit;
    if (mode === "play" && a.code === "KeyC") crouch = !crouch;
    if (a.code === "KeyE") use();
    if (a.code === "KeyP" || a.code === "Escape") pause();
  }
};
window.onkeyup = (a) => (keys[a.code] = 0);
window.onblur = pause;
canvas.onpointerdown = (a) => {
  drag = a.pointerId;
  canvas.setPointerCapture(drag);
};
canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
canvas.onpointermove = (a) => {
  if (
    mode === "play" &&
    (document.pointerLockElement || drag === a.pointerId)
  ) {
    yaw -= a.movementX * 0.0035;
    pitch = Math.max(-75, Math.min(75, pitch - a.movementY * 0.21));
  }
};
let pad = $("#pad");
pad.onpointerdown = (a) => {
  pad.setPointerCapture(a.pointerId);
  pad.onpointermove(a);
};
pad.onpointermove = (a) => {
  if (pad.hasPointerCapture(a.pointerId)) {
    let r = pad.getBoundingClientRect();
    sx = (a.clientX - r.left - 58) / 45;
    sz = (a.clientY - r.top - 58) / 45;
  }
};
pad.onlostpointercapture = () => (sx = sz = 0);
$("#touch button").onclick = use;
for (const [label, fn] of Object.entries({
  RUN: () => (sprint = !sprint),
  LOW: () => (crouch = !crouch),
  LIGHT: () => {
    if (stage !== "dark") lit = !lit;
  },
  BAG: inventory,
  Ⅱ: pause,
})) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  touch.append(b);
}
lamp.enabled = false;
app.on("update", (dt) => {
  if (mode !== "play") return;
  dt = Math.min(dt, 0.06);
  time += dt;
  const down = (k) => keys[k] || 0;
  yaw += dt * 2 * (down("ArrowLeft") - down("ArrowRight"));
  let x = down("KeyD") - down("KeyA") + sx,
    z = down("KeyS") - down("KeyW") + sz;
  let speed =
    (dt * (crouch ? 1.48 : down("ShiftLeft") || sprint ? 4.4 : 2.75)) /
    Math.max(1, Math.hypot(x, z));
  let a = Math.cos(yaw),
    b = Math.sin(yaw);
  const prev = p.z;
  move(p, (a * x + b * z) * speed, (a * z - b * x) * speed, c);
  if (open && pass && p.z > 1.06 && p.z < 3.33 && p.x < -0.49 && p.x > -1.4)
    p.x = -0.49;
  if (!pass && p.z < 3.37 && prev >= 3.37) p.z = 3.37;
  const leaf = stepDoor(dt, open);
  gate.setPosition(leaf.x, 1.24, leaf.z);
  gate.setEulerAngles(0, (leaf.yaw * 180) / Math.PI, 0);
  pass = leaf.pass;
  lamp.enabled = lit;
  torch.enabled = stage === "dark";
  held.enabled = stage === "carry" || stage === "empty";
  cell.enabled = ["dark", "inspect", "spare"].includes(stage);
  alarm.intensity = live
    ? 1.8 + Math.sin(time * 6)
    : 0.38 + 0.18 * Math.sin(time * 2);
  reed.root.setPosition(2.8 + Math.sin(time * 0.8) * 0.96, 0, 6.4);
  reed.root.setEulerAngles(0, Math.cos(time * 0.8) > 0 ? 90 : -90, 0);
  enemy.root.enabled = !research;
  crate.setPosition(c.x, 0, c.z);
  cam.setPosition(
    p.x,
    (crouch ? 1.05 : 1.6) + (x || z ? 0.025 * Math.sin(time * 11) : 0),
    p.z,
  );
  cam.setEulerAngles(pitch, (yaw * 180) / Math.PI, 0);
  hud.innerHTML =
    "<b>03:17　 /　 " +
    (research ? "ARCHIVE" : live ? "ALERT" : "LOCKDOWN") +
    "</b><br><br>" +
    (research ? "Explore the records • reception and grid" : task[stage]);
  hint.textContent =
    (time < until ? quote + "　" : "") +
    (near() ? (mobile ? "USE  " : "[E]  ") + near() : "");
  if (live) {
    door.setPosition(0, Math.min(4.5, door.getPosition().y + dt * 2), -11.65);
    const { facing, hit } = ai.tick(
      e,
      p,
      c,
      time,
      dt,
      lit,
      x || z ? (crouch ? 1 : down("ShiftLeft") || sprint ? 10 : 5) : 0,
    );
    enemy.root.setEulerAngles(0, facing, 0);
    enemy.root.setPosition(e.x, 0, e.z);
    source.setPosition(
      a * (e.x - p.x) - b * (e.z - p.z),
      0,
      b * (e.x - p.x) + a * (e.z - p.z),
    );
    if (time > walk) {
      tone(83, 0.32, 0.65, source);
      tone(155, 0.12, 0.23, source);
      walk = time + 0.39;
    }
    if (hit) end(false);
    else if (p.z < -11 && Math.abs(p.x) < 1.3) end(true);
  }
});
