import model from "./dopamine.json";
export function inspect(screen: HTMLElement, close: () => void) {
  screen.innerHTML =
    '<small>MOLECULAR ARCHIVE　 /　 681</small><p>Dopamine • PubChem computed conformer 000002A900000001<br>Drag to rotate. Pick two atoms for distance.</p><canvas style="position:static;width:min(84vw,920px);height:48vh;display:block;background:#09151caa"></canvas><p id="measure">O red · N blue · C grey · H white</p>';
  const c = screen.querySelector("canvas")!,
    g = c.getContext("2d")!;
  c.width = c.clientWidth * 2;
  c.height = c.clientHeight * 2;
  let yaw = 0,
    pitch = 0.3,
    scale = 1,
    solid = false,
    selected = -1;
  const info = screen.querySelector("#measure")!;
  const colors: Record<number, string> = {
    1: "#eefaff",
    6: "#657c86",
    7: "#4284ff",
    8: "#e94433",
  };
  let dots: { x: number; y: number; z: number; r: number; i: number }[] = [];
  function draw() {
    g.clearRect(0, 0, c.width, c.height);
    const unit = Math.min(c.width / 11, c.height / 7) * scale;
    dots = model.atoms.map(([a, x, y, z], i) => {
      const u = x * Math.cos(yaw) + z * Math.sin(yaw),
        v = z * Math.cos(yaw) - x * Math.sin(yaw);
      return {
        i,
        x: c.width / 2 + unit * u,
        y: c.height / 2 + unit * (y * Math.cos(pitch) - v * Math.sin(pitch)),
        z: v * Math.cos(pitch) + y * Math.sin(pitch),
        r: unit * (a === 1 ? 0.19 : 0.35) * (solid ? 3.4 : 1),
      };
    });
    for (const [i, j, n] of model.bonds) {
      const a = dots[i],
        b = dots[j];
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.lineWidth = n * unit * 0.085;
      g.strokeStyle = "#9dabb3";
      g.stroke();
    }
    dots.sort((a, b) => a.z - b.z);
    for (const { x, y, r, i } of dots) {
      const light = g.createRadialGradient(
        x - r * 0.35,
        y - r * 0.35,
        0,
        x,
        y,
        r,
      );
      light.addColorStop(0, "#ffffff");
      light.addColorStop(0.3, colors[model.atoms[i][0]]);
      light.addColorStop(1, "#101822");
      g.fillStyle = light;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      if (i === selected) {
        g.strokeStyle = "#ffbc66";
        g.lineWidth = 4;
        g.stroke();
      }
    }
  }
  let moved = 0;
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    moved = 0;
  };
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      moved += Math.hypot(e.movementX, e.movementY);
      yaw += e.movementX * 0.012;
      pitch += e.movementY * 0.012;
      draw();
    }
  };
  c.onpointerup = (e) => {
    if (moved > 5) return;
    const hit = [...dots]
      .reverse()
      .find(
        (d) => Math.hypot(d.x - e.offsetX * 2, d.y - e.offsetY * 2) < d.r + 6,
      );
    if (!hit) return;
    const j = hit.i;
    if (selected < 0) {
      selected = j;
      info.textContent = "Atom " + (j + 1) + " selected";
    } else {
      const a = model.atoms[selected],
        b = model.atoms[j];
      info.textContent =
        "Atoms " +
        (selected + 1) +
        " – " +
        (j + 1) +
        " • " +
        Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]).toFixed(3) +
        " Å";
      selected = -1;
    }
    draw();
  };
  function button(label: string, fn: () => void) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    screen.append(b);
  }
  button("−", () => {
    scale = Math.max(0.4, scale - 0.2);
    draw();
  });
  button("+", () => {
    scale = Math.min(3, scale + 0.2);
    draw();
  });
  button("STYLE", () => {
    solid = !solid;
    draw();
  });
  button("BACK", close);
  draw();
}
