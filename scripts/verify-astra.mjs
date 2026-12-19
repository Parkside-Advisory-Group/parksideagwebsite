import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

// Browser checks for the current site: night-ground design, Flow Board, Stall Check, Map/Cut/Chase/Check.
// Intake checks intercept /api/intake, so no lead is ever sent.
fs.mkdirSync("work/astra/verification", { recursive: true });
const browser = await chromium.launch({ headless: true });
const checks = [];
const failures = [];
async function check(name, fn) {
  try {
    await fn();
    checks.push(name);
    console.log("PASS", name);
  } catch (e) {
    failures.push({ name, error: String(e) });
    console.log("FAIL", name, String(e));
  }
}
const base = process.env.PREVIEW_URL || "http://localhost:3017";
const routes = [
  "/",
  "/method",
  "/blueprint",
  "/pricing",
  "/stall-check",
  "/security-check",
  "/about",
  "/use-cases",
  "/use-cases/contractors",
  "/field-notes",
  "/intake",
  "/privacy",
];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(base, { waitUntil: "networkidle" });

const looping = (p) =>
  p.evaluate(
    () =>
      document.getAnimations().filter((animation) => {
        const timing = animation.effect && animation.effect.getTiming();
        return timing && (timing.iterations === Infinity || timing.iterations > 1);
      }).length,
  );

await check("Home metadata, one headline, and a live Flow Board", async () => {
  assert.match(await page.title(), /Parkside/);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal((await page.locator("h1").innerText()).replace(/\s+/g, " ").trim(), "Most work isn't lost. It stalls.");
  const board = page.locator(".px-flow").first();
  await board.waitFor();
  assert.equal(await board.locator("canvas").count(), 1);
  assert.match((await board.locator("canvas").getAttribute("aria-label")) ?? "", /Map, Cut, Chase and Check/);
});

await check("The method reads Map, Cut, Chase, Check", async () => {
  const names = await page.locator(".px-moves h3").allInnerTexts();
  assert.deepEqual(names.map((n) => n.trim()), ["Map", "Cut", "Chase", "Check"]);
});

await check("The Flow Board switch works and the method cuts waste", async () => {
  const board = page.locator(".px-flow").first();
  await board.scrollIntoViewIfNeeded();
  await board.getByRole("button", { name: "No method" }).click();
  assert.equal(await board.getAttribute("data-method"), "off");
  await board.getByRole("button", { name: "Map, Cut, Chase, Check" }).click();
  assert.equal(await board.getAttribute("data-method"), "on");
  await page.waitForFunction(() => {
    const cell = [...document.querySelectorAll(".px-flow-counts div")].find((d) => /Steps cut/.test(d.textContent ?? ""));
    return cell && Number(cell.querySelector("dd")?.textContent) > 0;
  }, null, { timeout: 15000 });
  assert.ok((await board.locator(".px-flow-log li").count()) > 0);
});

await check("Every homepage internal link returns successfully", async () => {
  const links = await page
    .locator("a")
    .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => h?.startsWith("/")))]);
  for (const href of links) {
    const r = await page.request.get(base + href.split("#")[0]);
    assert.equal(r.status(), 200, href);
  }
});

await check("Every route has one h1, canonical metadata, and no desktop overflow", async () => {
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    assert.equal(await page.locator("h1").count(), 1, route);
    assert.equal(await page.locator('link[rel="canonical"]').count(), 1, route);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, route);
  }
});

await check("Legacy growth audit permanently redirects to intake", async () => {
  const response = await page.request.get(base + "/growth-audit", { maxRedirects: 0 });
  assert.equal(response.status(), 301);
  assert.match(response.headers().location ?? "", /\/intake$/);
});

await check("The Stall Check gives one result after six answers, with nothing sent", async () => {
  const requests = [];
  const onRequest = (request) => {
    if (request.method() === "POST") requests.push(request.url());
  };
  page.on("request", onRequest);
  await page.goto(base + "/stall-check", { waitUntil: "networkidle" });
  const check = page.locator(".px-check").first();
  for (let i = 0; i < 6; i += 1) {
    await check.locator(".px-option").first().click();
  }
  await check.locator(".px-result").waitFor();
  assert.match(await check.locator(".px-result-kicker").innerText(), /It stalls at (Map|Cut|Chase|Check)\./i);
  assert.equal(await check.locator('.px-result-steps li[aria-current="step"]').count(), 1);
  page.off("request", onRequest);
  assert.deepEqual(requests, []);
});

await check("Blueprint page shows the two maps and its price", async () => {
  await page.goto(base + "/blueprint", { waitUntil: "networkidle" });
  const text = await page.locator("main").innerText();
  assert.match(text, /\$[\d,]+–\$[\d,]+/);
  assert.match(text, /Two maps/i);
  assert.match(text, /Illustrative/i);
});

await check("Security Check page states the disclaimer", async () => {
  await page.goto(base + "/security-check", { waitUntil: "networkidle" });
  assert.match(await page.locator("h1").innerText(), /See the risk/);
  assert.match(
    await page.locator("main").innerText(),
    /The AI-Ready Security Check is a practical operations and risk review\. It is not a penetration test, audit, or certification\./,
  );
});

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on("pageerror", (e) => errors.push(e.message));
await mobile.goto(base, { waitUntil: "networkidle" });

await check("Mobile hero shows the headline high and the board below it", async () => {
  assert.match(await mobile.locator("h1").innerText(), /Most work isn't lost/);
  const heading = await mobile.locator("h1").boundingBox();
  assert(heading && heading.y < 500, JSON.stringify(heading));
  const canvas = await mobile.locator(".px-flow canvas").first().boundingBox();
  assert(canvas && canvas.width <= 390, JSON.stringify(canvas));
});

await check("Mobile menu opens, escapes, and navigates", async () => {
  await mobile.getByRole("button", { name: "Open menu" }).click();
  assert.equal(await mobile.evaluate(() => document.body.style.overflow), "hidden");
  await mobile.keyboard.press("Escape");
  assert.equal(await mobile.locator(".atelier-menu-panel").count(), 0);
  await mobile.getByRole("button", { name: "Open menu" }).click();
  await mobile.locator(".atelier-menu-panel").getByRole("link", { name: /^About$/ }).click();
  await mobile.waitForURL("**/about");
  assert.notEqual(await mobile.evaluate(() => document.body.style.overflow), "hidden");
});

await check("Small phone through large desktop stay within the viewport", async () => {
  for (const width of [320, 360, 390, 430, 600, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/method", "/blueprint", "/pricing"]) {
      await page.goto(base + route, { waitUntil: "domcontentloaded" });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, route + " " + width);
    }
  }
});
await mobile.close();

const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
await check("Reduced motion: a still board, visible content, no looping motion", async () => {
  await reduced.goto(base, { waitUntil: "networkidle" });
  const canvas = reduced.locator(".px-flow canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  await reduced.waitForTimeout(300);
  const a = createHash("sha256").update(await canvas.screenshot()).digest("hex");
  await reduced.waitForTimeout(600);
  const b = createHash("sha256").update(await canvas.screenshot()).digest("hex");
  assert.equal(a, b);
  assert.equal(await looping(reduced), 0);
  const hidden = await reduced
    .locator(".px-reveal")
    .evaluateAll((es) => es.filter((e) => getComputedStyle(e).opacity !== "1").length);
  assert.equal(hidden, 0);
  await reduced.screenshot({ path: "work/astra/verification/reduced-motion.png" });
});
await reduced.close();

await check("Intake success shows the reply window and no lead score (request intercepted)", async () => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route("**/api/intake", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "ok", correlationId: "PS-INTAKE-TEST" }) }),
  );
  await page.goto(base + "/intake?interest=blueprint", { waitUntil: "networkidle" });
  await page.locator("#name").fill("Dana Prospect");
  await page.locator("#email").fill("dana@example.com");
  await page.locator("#business-name").fill("Prospect Co");
  await page.locator("#primary-pain").fill("Estimate follow-up goes quiet.");
  await page.locator("#current-process").fill("The office checks email when someone remembers.");
  await page.getByRole("checkbox", { name: /permission/i }).check();
  await page.locator(".intake-submit").click();
  await page.getByRole("heading", { name: "Sent." }).waitFor();
  const text = await page.locator("main").innerText();
  assert.equal(text.includes("Lead score"), false);
  assert.match(text, /We reply within 2 business days/);
  await page.unroute("**/api/intake");
});

await check("A missing route returns 404", async () =>
  assert.equal((await page.request.get(base + "/not-a-real-parkside-page")).status(), 404),
);
await check("No unhandled browser errors", async () => assert.deepEqual(errors, []));

fs.writeFileSync("work/astra/verification/results.json", JSON.stringify({ date: new Date().toISOString(), base, checks, failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
