import assert from "node:assert/strict";
import { after } from "node:test";
import test from "node:test";
import { chromium, devices } from "playwright";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3017";

const routes = [
  "/",
  "/pricing",
  "/method",
  "/about",
  "/privacy",
  "/intake",
  "/security-check",
  "/stall-check",
  "/blueprint",
  "/use-cases",
  "/use-cases/contractors",
  "/field-notes",
];

const viewports = [
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 844, height: 390 },
  { width: 820, height: 1180 },
  { width: 1024, height: 1366 },
  { width: 1280, height: 800 },
];

const chipSelector = [
  ".ledger-line > span",
  ".compare-head strong",
  "button",
  ".btn",
  ".atelier-button",
  ".atelier-header-cta",
  ".hero-pause",
  "summary",
  "input",
  "select",
  "textarea",
  ".eyebrow",
  ".atelier-label",
  ".phone-time",
  ".node-small",
  "i",
  ".ledger-who",
  ".intake-honeypot",
  ".skip-link",
  ".px-button",
  ".px-card-kicker",
  ".px-rung-flag",
  ".px-sheet-tag",
  ".px-flow",
  ".px-check",
  ".px-trades li",
  ".px-steps li > span",
].join(",");

type Report = {
  problems: string[];
  overflow: number;
  taps: string[];
  stageOverflow: number;
};

const measure = `function measure(chips) {
  function alpha(color) {
    const match = color.match(/rgba?\\(([^)]+)\\)/);
    if (!match) return 0;
    const parts = match[1].split(",").map((part) => part.trim());
    return parts.length < 4 ? 1 : Number(parts[3]);
  }
  function filled(el) {
    const style = getComputedStyle(el);
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const shadow = style.boxShadow !== "none";
    const painted = alpha(style.backgroundColor) > 0.03;
    const border = ["top", "right", "bottom", "left"].some((side) => {
      const width = parseFloat(style.getPropertyValue("border-" + side + "-width"));
      const line = style.getPropertyValue("border-" + side + "-style");
      return width > 0 && line !== "none";
    });
    return { painted: painted || shadow || border, radius, plainRow: !painted && !shadow && radius < 1 && border };
  }
  const problems = [];
  const viewportWidth = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll("body *")) {
    if (!(el instanceof HTMLElement) || el.closest(chips)) continue;
    const box = filled(el);
    if (!box.painted || box.plainRow) continue;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
    const innerLeft = rect.left + (parseFloat(style.borderLeftWidth) || 0);
    const innerRight = rect.right - (parseFloat(style.borderRightWidth) || 0);
    const innerTop = rect.top + (parseFloat(style.borderTopWidth) || 0);
    const innerBottom = rect.bottom - (parseFloat(style.borderBottomWidth) || 0);
    const min = rect.width < viewportWidth - 8 && box.radius > 8 ? 20 : 16;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      let ancestor = node.parentElement;
      let closerFilled = false;
      while (ancestor && ancestor !== el) {
        const state = filled(ancestor);
        if (state.painted && !state.plainRow) { closerFilled = true; break; }
        ancestor = ancestor.parentElement;
      }
      if (!closerFilled && node.parentElement && !node.parentElement.closest("[aria-hidden='true'], details:not([open])")) {
        const text = (node.textContent || "").replace(/\\s+/g, " ").trim();
        if (text) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const piece of range.getClientRects()) {
            if (piece.width < 1 || piece.height < 1) continue;
            const overlaps = piece.right > innerLeft && piece.left < innerRight && piece.bottom > innerTop && piece.top < innerBottom;
            if (!overlaps) continue;
            const distance = Math.min(piece.left - innerLeft, innerRight - piece.right, piece.top - innerTop, innerBottom - piece.bottom);
            if (distance < min - 0.5) problems.push(el.tagName + "." + String(el.className).slice(0, 50) + " \\"" + text.slice(0, 28) + "\\" " + distance.toFixed(1));
          }
        }
      }
      if (problems.length > 5) break;
      node = walker.nextNode();
    }
    if (problems.length > 5) break;
  }
  const taps = [];
  if (viewportWidth <= 430) {
    for (const el of document.querySelectorAll("a, button, summary, input, select")) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.tagName === "A" && el.parentElement && el.parentElement.tagName === "P") continue;
      if (el.closest(".skip-link, .intake-honeypot, [aria-hidden='true']")) continue;
      // A checkbox inside its label row is tapped through the whole label.
      if (el.tagName === "INPUT" && el.closest("label")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const small = Math.min(rect.width, rect.height);
      if (small < 44) taps.push(el.tagName + "." + String(el.className).slice(0, 40) + " " + small.toFixed(0));
    }
  }
  const stage = document.querySelector("#workflow-detail");
  return {
    problems,
    overflow: document.documentElement.scrollWidth - viewportWidth,
    taps: taps.slice(0, 8),
    stageOverflow: stage ? stage.scrollWidth - stage.clientWidth : 0
  };
}`;

const browserPromise = chromium.launch({ headless: true });

test("text stays inset, pages do not scroll sideways, and phone targets are 44px", async () => {
  const browser = await browserPromise;
  const failures: string[] = [];
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport,
      isMobile: viewport.width <= 430,
      hasTouch: viewport.width < 1024,
      userAgent: viewport.width < 1024 ? devices["iPhone 13"].userAgent : devices["Desktop Chrome"].userAgent,
    });
    const page = await context.newPage();
    for (const route of routes) {
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded" });
      if (!response?.ok()) {
        failures.push(`${route} ${viewport.width} status ${response?.status()}`);
        continue;
      }
      const report = (await page.evaluate(
        `(() => { ${measure}; return measure(${JSON.stringify(chipSelector)}); })()`,
      )) as Report;
      const label = `${route} ${viewport.width}x${viewport.height}`;
      if (report.problems.length) failures.push(`${label} inset: ${report.problems.join(" | ")}`);
      if (report.overflow > 1) failures.push(`${label} overflow ${report.overflow}`);
      if (report.taps.length) failures.push(`${label} taps: ${report.taps.join(" | ")}`);
      if (route === "/" && report.stageOverflow > 1) failures.push(`${label} stage ${report.stageOverflow}`);
    }
    await context.close();
  }
  assert.deepEqual(failures, [], failures.join("\n"));
});

after(async () => {
  const browser = await browserPromise;
  await browser.close();
});
