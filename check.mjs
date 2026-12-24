import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("test-results", { recursive: true });
const b = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let errors = [],
    avatar = false;
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    if (["error", "warning"].includes(m.type()))
      console.log(m.text().slice(0, 200));
  });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("response", (r) => {
    if (r.url().includes("avatarka.png")) {
      console.log(r.status(), r.url());
      avatar ||= r.ok();
    }
  });
  await p.goto(process.env.URL || "http://127.0.0.1:4188");
  await p.waitForSelector("canvas");
  await p.waitForSelector(".loader", { state: "detached", timeout: 15000 });
  assert(avatar);
  const snap = async (i) => {
    await p.waitForTimeout(500);
    await p.screenshot({ path: `test-results/${i}.png` });
  };
  await snap(0);
  async function go(i) {
    await p.locator("nav button").nth(i).click();
    await p.waitForFunction((i) => Math.abs(scrollY - i * innerHeight) < 2, i, {
      timeout: 6500,
    });
    await snap(i);
  }
  await p.mouse.wheel(0, 450);
  await p.waitForFunction(() => scrollY > 250);
  for (let i = 1; i <= 2; i++) {
    await go(i);
    await p.mouse.click(715, 285);
    await p.waitForSelector("dialog", { timeout: 8000 });
    const text = await p.locator("dialog p").innerText();
    await p.keyboard.press("ArrowRight");
    assert.notEqual(await p.locator("dialog p").innerText(), text);
    await p.keyboard.press("Escape");
    await p.waitForSelector("dialog", { state: "detached" });
  }
  await go(3);
  await p.evaluate(() => {
    window.open = (url) => {
      window.lastContact = url;
      return null;
    };
  });
  await p.mouse.click(965, 330);
  await p.waitForFunction(
    () => window.lastContact === "https://github.com/mrshmll",
    null,
    { timeout: 3000 },
  );
  await p.locator(".brand").click();
  await p.waitForFunction(() => scrollY < 2);
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await p.locator(".quality").click();
  await p.waitForFunction(() => document.querySelector("canvas").width < 390);
  const phone = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  phone.on("pageerror", (e) => errors.push(e.message));
  phone.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await phone.goto(p.url());
  await phone.waitForSelector("canvas");
  await phone.waitForSelector(".loader", { state: "detached" });
  const anchors = phone.locator("nav button");
  for (const [index, selector] of [
    [1, ".thoughts"],
    [2, ".projects"],
  ]) {
    await anchors.nth(index).tap();
    await phone.waitForFunction(
      (i) => Math.abs(scrollY - i * innerHeight) < 2,
      index,
    );
    await phone.screenshot({ path: `test-results/phone-${index}.png` });
    await phone.touchscreen.tap(108, 420);
    await phone.waitForSelector(`dialog${selector}`, { timeout: 8000 });
    await phone.getByLabel("Закрыть").tap();
    await phone.waitForSelector("dialog", { state: "detached" });
  }
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.waitForFunction(
    () => Math.abs(scrollY - 2 * innerHeight) < 2,
    null,
    { timeout: 4000 },
  );
  await phone.setViewportSize({ width: 390, height: 844 });
  await phone.waitForFunction(
    () => Math.abs(scrollY - 2 * innerHeight) < 2,
    null,
    { timeout: 4000 },
  );
  await anchors.last().tap();
  await phone.waitForSelector(".links");
  await phone.screenshot({ path: "test-results/phone-desk.png" });
  await phone.evaluate(() => {
    window.open = (url) => {
      window.lastContact = url;
      return null;
    };
  });
  await phone.touchscreen.tap(236, 463);
  await phone.waitForFunction(
    () => window.lastContact === "https://t.me/marshmll",
    null,
    { timeout: 4000 },
  );
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await b.close();
}
