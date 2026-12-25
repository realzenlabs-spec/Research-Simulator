import { mkdirSync } from "node:fs";
mkdirSync("captures", { recursive: true });
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  for (let mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 740, height: 390 }
        : { width: 960, height: 540 },
      hasTouch: mobile,
    });
    const errors = [];
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 300));
    });
    await p.goto(server.resolvedUrls.local[0]);
    await p.waitForSelector("#screen button");
    await p.waitForTimeout(800);
    await p.screenshot({ path: "captures/menu" + mobile + ".png" });
    await p.getByText("MOLECULES", { exact: true }).click();
    await p.getByText("STYLE", { exact: true }).click();
    await p.screenshot({ path: "captures/structure" + mobile + ".png" });
    await p.getByText("BACK", { exact: true }).click();
    await p.click("#screen button");
    await p.waitForSelector("#hud");
    assert.equal(await p.isVisible("#pad"), mobile);
    if (mobile) await p.tap("#touch button:first-of-type");
    else {
      await p.keyboard.down("w");
      await p.waitForTimeout(650);
      await p.keyboard.up("w");
    }
    await p.screenshot({ path: "captures/game" + mobile + ".png" });
    await p.keyboard.press("Tab");
    await p.getByText("CLOSE", { exact: true }).click();
    await p.keyboard.press("p");
    await p.getByText("SETTINGS", { exact: true }).click();
    await p.locator("input").fill("32");
    await p.getByText("RETURN", { exact: true }).click();
    await p.getByText("RESUME").click();
    await p.waitForSelector("#hud");
    assert.equal(errors.length, 0);
    console.log(mobile ? "Touch passed" : "Desktop passed");
    console.log(
      await p.evaluate(async () => {
        let t = performance.now();
        for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame);
        return [20000 / (performance.now() - t), navigator.userAgent];
      }),
    );
    await p.reload();
    await p.getByText("CONTINUE", { exact: true }).click();
    await p.waitForSelector("#hud");
    await p.close();
  }
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on("pageerror", console.error);
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    let queue = [],
      now;
    window.requestAnimationFrame = (fn) =>
      window.manual ? queue.push(fn) : raf(fn);
    window.run = (code, n) => {
      window.onkeydown({ code });
      for (let i = 0; i < n; i++) {
        now = (now ?? performance.now()) + 50;
        queue.splice(0).forEach((fn) => fn(now));
      }
      window.onkeyup({ code });
    };
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("#screen button");
  await page.evaluate(() => {
    window.manual = true;
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    document.querySelector("#screen button").click();
    run("Idle", 3);
    run("KeyD", 16);
    run("KeyW", 40);
    run("KeyE", 1);
    run("KeyA", 16);
    run("KeyE", 1);
    run("Idle", 16);
  });
  console.log(await page.locator("#hud").innerText());
  await page.evaluate(() => {
    const grid = () => {
      run("KeyW", 18);
      run("KeyD", 16);
      run("KeyW", 30);
      run("KeyE", 1);
    };
    grid();
    run("KeyS", 30);
    run("KeyA", 16);
    run("KeyS", 18);
    run("KeyA", 14);
    run("KeyE", 1);
    run("KeyD", 14);
    grid();
    run("KeyE", 1);
    run("KeyE", 1);
  });
  console.log(await page.locator("body").innerText());
  await page.screenshot({ path: "captures/grid.png" });
  await page.evaluate(() => {
    const click = (s) =>
      [...document.querySelectorAll("button")]
        .find((b) => b.textContent === s)
        .click();
    click("3 A");
    click("7 A");
    click("ENERGIZE");
    if (!document.body.textContent.includes("Seal offline"))
      throw Error("seal bypass");
    click("7 A");
    click("2 A");
    click("5 A");
    click("ENERGIZE");
    window.onkeydown({ code: "ShiftLeft" });
    run("KeyW", 30);
    run("KeyA", 10);
    run("KeyW", 12);
  });
  assert.equal(await page.locator("h1").textContent(), "SURFACE");
  console.log("Escape passed");
  await page.close();
} finally {
  await browser?.close();
  server.httpServer.close();
}
