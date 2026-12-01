import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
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
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(base, { waitUntil: "networkidle" });
await page.evaluate(
  () => (document.documentElement.style.scrollBehavior = "auto"),
);
await check("Home metadata, one headline, and a visible job ledger", async () => {
  assert.match(await page.title(), /Parkside/);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(
    (await page.locator("h1").innerText()).replace(/\s+/g, " ").trim(),
    "Most work isn't lost. It stalls.",
  );
  await page.locator(".ledger-sheet").waitFor();
  assert.equal(await page.locator("canvas").count(), 0);
});
await check("The ledger changes once and then stays still", async () => {
  await page.waitForTimeout(1800);
  const ledger = page.locator(".ledger");
  const hash = async () =>
    createHash("sha256")
      .update(await ledger.screenshot())
      .digest("hex");
  const a = await hash();
  await page.waitForTimeout(700);
  assert.equal(await hash(), a);
  assert.equal(
    await page.locator(".ledger-after").first().evaluate((element) => getComputedStyle(element).opacity),
    "1",
  );
  const looping = await page.evaluate(() =>
    document.getAnimations().filter((animation) => {
      const timing = animation.effect && animation.effect.getTiming();
      return timing && (timing.iterations === Infinity || timing.iterations > 1);
    }).length,
  );
  assert.equal(looping, 0);
});
await check(
  "All four capability selections produce the corresponding detail",
  async () => {
    const titles = [
      "Every inquiry gets an owner.",
      "One view of open work.",
      "The next person has the details.",
      "AI writes the draft. You send it.",
    ];
    for (let i = 0; i < 4; i++) {
      await page.locator(".workflow-options button").nth(i).click();
      assert.equal(
        await page.locator(".workflow-detail h3").innerText(),
        titles[i],
      );
      assert.equal(
        await page
          .locator('.workflow-options button[aria-pressed="true"]')
          .count(),
        1,
      );
    }
  },
);
await check("Every homepage internal link returns successfully", async () => {
  const links = await page
    .locator("a")
    .evaluateAll((as) => [
      ...new Set(
        as.map((a) => a.getAttribute("href")).filter((h) => h?.startsWith("/")),
      ),
    ]);
  for (const href of links) {
    const r = await page.request.get(base + href);
    assert.equal(r.status(), 200, href);
  }
});
await check(
  "Every route has one h1, canonical metadata, and no desktop overflow",
  async () => {
    for (const route of [
      "/services",
      "/blueprint",
      "/use-cases",
      "/about",
      "/field-notes",
      "/intake",
      "/opportunity-estimator",
      "/use-cases/contractors",
      "/security-check",
      "/privacy",
    ]) {
      await page.goto(base + route, { waitUntil: "networkidle" });
      assert.equal(await page.locator("h1").count(), 1, route);
      assert.equal(
        await page.locator('link[rel="canonical"]').count(),
        1,
        route,
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        route,
      );
    }
  },
);
await check("Legacy growth audit permanently redirects to intake", async () => {
  const response = await page.request.get(base + "/growth-audit", { maxRedirects: 0 });
  assert.equal(response.status(), 301);
  assert.match(response.headers().location ?? "", /\/intake$/);
});
await check(
  "Estimator calculates and displays strongest readiness case",
  async () => {
    await page.goto(base + "/opportunity-estimator", {
      waitUntil: "networkidle",
    });
    for (const label of [
      "76+",
      "Missed calls",
      "Several times a day",
      "One person",
      "A recent example",
      "Lost work or slow replies",
      "This quarter",
    ])
      await page.getByRole("radio", { name: label, exact: true }).check();
    for (const label of ["Email", "Spreadsheets", "CRM"])
      await page.getByRole("checkbox", { name: label, exact: true }).check();
    await page.getByRole("button", { name: /See the next step/ }).click();
    assert.equal(await page.locator(".estimator-score").count(), 0);
    assert.match(
      await page.locator(".estimator-result").innerText(),
      /Your missed-call follow-up is ready to fix/,
    );
    assert.match(
      await page.locator(".estimator-result").innerText(),
      /Book a Snapshot on your missed-call follow-up/,
    );
  },
);
const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
await mobile.goto(base, { waitUntil: "networkidle" });
await check("Mobile hero shows the ledger without a canvas", async () => {
  assert.equal(await mobile.locator("canvas").count(), 0);
  assert.match(await mobile.locator("h1").innerText(), /Most work isn't lost/);
  await mobile.locator(".ledger-sheet").waitFor();
  const heading = await mobile.locator("h1").boundingBox();
  assert(heading && heading.y < 700, JSON.stringify(heading));
});

await check(
  "Mobile menu opens, traps focus, escapes, and navigates",
  async () => {
    await mobile.getByRole("button", { name: "Open menu" }).click();
    assert.equal(
      await mobile.evaluate(() => document.body.style.overflow),
      "hidden",
    );
    await mobile.keyboard.press("Shift+Tab");
    assert.equal(
      await mobile.evaluate(() =>
        document.activeElement?.getAttribute("aria-label"),
      ),
      "Close menu",
    );
    await mobile.keyboard.press("Escape");
    assert.equal(await mobile.locator(".atelier-menu-panel").count(), 0);
    await mobile.getByRole("button", { name: "Open menu" }).click();
    await mobile
      .locator(".atelier-menu-panel")
      .getByRole("link", { name: /^About$/ })
      .click();
    await mobile.waitForURL("**/about");
    assert.notEqual(
      await mobile.evaluate(() => document.body.style.overflow),
      "hidden",
    );
  },
);
await check(
  "Closing the menu preserves the scrolled header background",
  async () => {
    await mobile.goto(base, { waitUntil: "networkidle" });
    await mobile.locator("#capabilities").scrollIntoViewIfNeeded();
    await mobile.waitForTimeout(450);
    await mobile.getByRole("button", { name: "Open menu" }).click();
    await mobile.getByRole("button", { name: "Close menu" }).click();
    await mobile.waitForTimeout(450);
    assert.equal(
      await mobile
        .locator("header")
        .evaluate((e) => getComputedStyle(e).backgroundColor),
      "rgb(122, 31, 43)",
    );
  },
);
await check(
  "Browser Back closes mobile menu and restores scrolling",
  async () => {
    await mobile.goto(base, { waitUntil: "networkidle" });
    await mobile.getByRole("button", { name: "Open menu" }).click();
    await mobile
      .locator(".atelier-menu-panel")
      .getByRole("link", { name: /What we do/ })
      .click();
    await mobile.waitForURL("**/services");
    await mobile.getByRole("button", { name: "Open menu" }).click();
    await mobile.goBack();
    await mobile.waitForURL(base + "/");
    await mobile.waitForTimeout(300);
    assert.equal(await mobile.locator(".atelier-menu-panel").count(), 0);
    assert.notEqual(
      await mobile.evaluate(() => document.body.style.overflow),
      "hidden",
    );
  },
);
await check(
  "Mobile workflow selection scrolls the changed response into view",
  async () => {
    await mobile.goto(base, { waitUntil: "networkidle" });
    await mobile.locator(".workflow-options button").nth(2).click();
    await mobile.waitForTimeout(1300);
    const box = await mobile.locator("#workflow-detail").boundingBox();
    assert(box && box.y >= 75 && box.y < 200, JSON.stringify(box));
    assert.match(
      await mobile.locator(".workflow-detail h3").innerText(),
      /The next person has the details/,
    );
  },
);
await check(
  "Small phone through large desktop remain within viewport",
  async () => {
    for (const width of [
      320, 360, 390, 430, 600, 760, 768, 820, 1024, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base, { waitUntil: "domcontentloaded" });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        `width ${width}`,
      );
      const heading = await page.locator("h1").boundingBox();
      assert(heading && heading.x >= 0, `heading ${width}`);
    }
  },
);
await page.goto(base + "/privacy", { waitUntil: "domcontentloaded" });
await mobile.close();
const reduced = await browser.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
await check(
  "Reduced motion has a still ledger, visible content and no looping motion",
  async () => {
    await reduced.goto(base, { waitUntil: "networkidle" });
    await reduced.locator(".ledger-hero").scrollIntoViewIfNeeded();
    assert.equal(await reduced.locator("canvas").count(), 0);
    assert.equal(
      await reduced.locator(".ledger-after").first().evaluate((element) => getComputedStyle(element).opacity),
      "1",
    );
    assert.equal(
      await reduced.locator(".ledger-before").first().evaluate((element) => getComputedStyle(element).opacity),
      "0",
    );
    const ledger = reduced.locator(".ledger");
    const a = createHash("sha256")
      .update(await ledger.screenshot())
      .digest("hex");
    await reduced.waitForTimeout(500);
    const b = createHash("sha256")
      .update(await ledger.screenshot())
      .digest("hex");
    assert.equal(a, b);
    const looping = await reduced.evaluate(() =>
      document.getAnimations().filter((animation) => {
        const timing = animation.effect && animation.effect.getTiming();
        return timing && (timing.iterations === Infinity || timing.iterations > 1);
      }).length,
    );
    assert.equal(looping, 0);
    const hidden = await reduced
      .locator("[data-reveal]")
      .evaluateAll(
        (es) => es.filter((e) => getComputedStyle(e).opacity !== "1").length,
      );
    assert.equal(hidden, 0);
    await reduced.screenshot({
      path: "work/astra/verification/reduced-motion.png",
    });
  },
);
await check("Keyboard-only homepage check never leaves focus on the body", async () => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base, { waitUntil: "networkidle" });
  const choice = page.locator("#workflow-readiness .readiness-options button").first();
  await choice.focus();
  await page.keyboard.press("Enter");
  const tag = await page.evaluate(() => document.activeElement?.tagName ?? "BODY");
  assert.notEqual(tag, "BODY");
});
await check("Ledger accessible name keeps one owner state", async () => {
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const name = (await page.locator("figure.ledger").getAttribute("aria-label")) ?? "";
  const hasUnassigned = /unassigned/i.test(name);
  const hasOfficeLead = /office lead/i.test(name);
  assert.equal(hasUnassigned && hasOfficeLead, false);
  assert.equal(hasUnassigned || hasOfficeLead, true);
});
await check("Full estimator result receives focus", async () => {
  await page.goto(base + "/opportunity-estimator", { waitUntil: "networkidle" });
  for (const label of ["Estimate follow-up", "Daily", "One person", "Lost work or slow replies"]) {
    await page.getByRole("radio", { name: label, exact: true }).check();
  }
  await page.getByRole("button", { name: /See the next step/ }).click();
  await page.waitForFunction(() => document.activeElement?.closest(".estimator-result"));
});
await check("No horizontal overflow at 360, 390, and 1280", async () => {
  for (const width of [360, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/opportunity-estimator", "/intake", "/services"]) {
      await page.goto(base + route, { waitUntil: "domcontentloaded" });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
        `${route} ${width}`,
      );
    }
  }
});
await check("Intake success shows no lead score", async () => {
  await page.route("**/api/intake", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ message: "ok", correlationId: "PS-INTAKE-TEST" }),
    }),
  );
  await page.goto(base + "/intake", { waitUntil: "networkidle" });
  await page.locator("#name").fill("Dana Prospect");
  await page.locator("#email").fill("dana@example.com");
  await page.locator("#business-name").fill("Prospect Co");
  await page.locator("#primary-pain").fill("Estimate follow-up goes quiet.");
  await page.locator("#current-process").fill("The office checks email when someone remembers.");
  await page.getByRole("checkbox", { name: /permission/i }).check();
  await page.getByRole("button", { name: "Send to Anthony" }).click();
  await page.getByText("Got it. Anthony will reply by email").waitFor();
  assert.equal((await page.locator("main").innerText()).includes("Lead score"), false);
  assert.equal(await page.getByRole("heading", { name: "Book a free Snapshot." }).count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Sent." }).count(), 1);
  assert.equal((await page.locator("main").innerText()).includes("What happens next"), false);
  assert.match(await page.locator("main").innerText(), /Anthony replies within 2 business days/);
  await page.unroute("**/api/intake");
});
await check("Intake success puts the header above the message and hides the skip link", async () => {
  for (const width of [390, 1280]) {
    for (const interest of ["snapshot", "security-check", "blueprint"]) {
      const visitor = await browser.newPage({ viewport: { width, height: 844 } });
      await visitor.route("**/api/intake", (route) =>
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ message: "ok" }),
        }),
      );
      const path = interest === "snapshot" ? "/intake" : `/intake?interest=${interest}`;
      await visitor.goto(base + path, { waitUntil: "networkidle" });
      await visitor.locator("#name").fill("Dana Prospect");
      await visitor.locator("#email").fill("dana@example.com");
      await visitor.locator("#business-name").fill("Prospect Co");
      await visitor.locator("#primary-pain").fill("Estimate follow-up goes quiet.");
      await visitor.locator("#current-process").fill("The office checks email when someone remembers.");
      await visitor.getByRole("checkbox", { name: /permission/i }).check();
      await visitor.getByRole("button", { name: "Send to Anthony" }).click();
      const sent = visitor.getByRole("heading", { name: "Sent." });
      await sent.waitFor();
      await visitor.waitForFunction(() => {
        const heading = document.querySelector(".intake-form h2");
        const header = document.querySelector("header");
        if (!heading || !header || document.activeElement !== heading) return false;
        return heading.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 1;
      });
      const state = await visitor.evaluate(() => {
        const header = document.querySelector("header");
        const heading = document.querySelector(".intake-form h2");
        const skip = document.querySelector(".skip-link");
        const footer = document.querySelector("footer");
        const skipBox = skip.getBoundingClientRect();
        const headingBox = heading.getBoundingClientRect();
        const headerBox = header.getBoundingClientRect();
        const footerBottom = footer.getBoundingClientRect().bottom + window.scrollY;
        return {
          headerPrecedes: Boolean(header.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING),
          skipOnScreen: skipBox.width > 8 && skipBox.height > 8 && skipBox.bottom > 0 && skipBox.top < window.innerHeight,
          focused: document.activeElement === heading,
          headingBelowHeader: headingBox.top >= headerBox.bottom - 1,
          headingInView: headingBox.top < window.innerHeight && headingBox.bottom > headerBox.bottom,
          gapBelowFooter: Math.round(document.documentElement.scrollHeight - footerBottom),
        };
      });
      const label = `${interest} ${width}`;
      assert.equal(state.headerPrecedes, true, label);
      assert.equal(state.skipOnScreen, false, label);
      assert.equal(state.focused, true, label);
      assert.equal(state.headingBelowHeader, true, label);
      assert.equal(state.headingInView, true, label);
      assert.ok(state.gapBelowFooter <= 1, `${interest} ${width} gap ${state.gapBelowFooter}`);
      await visitor.close();
    }
  }
});
await check("Security Check page states the fee and the disclaimer", async () => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(base + "/security-check", { waitUntil: "networkidle" });
  assert.match(await p.locator("h1").innerText(), /See the risk before you automate/);
  const text = await p.locator("main").innerText();
  assert.match(text, /\$500/);
  assert.match(
    text,
    /The AI-Ready Security Check is a practical operations and risk review\. It is not a penetration test, audit, or certification\./,
  );
  await p.close();
});
await check("A missing route returns 404", async () =>
  assert.equal(
    (await page.request.get(base + "/not-a-real-parkside-page")).status(),
    404,
  ),
);
await check("No unhandled browser errors", async () =>
  assert.deepEqual(errors, []),
);
const report = { date: new Date().toISOString(), base, checks, failures };
fs.writeFileSync(
  "work/astra/verification/results.json",
  JSON.stringify(report, null, 2),
);
await browser.close();
if (failures.length) process.exitCode = 1;
