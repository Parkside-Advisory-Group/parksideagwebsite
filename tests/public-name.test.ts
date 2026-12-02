import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";

const roots = ["app", "components", "lib", "public"];
const extraFiles = ["CREDITS.md"];
const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".svg",
  ".ts",
  ".tsx",
  ".txt",
  ".xml",
]);
const namePattern = /\b(Anthony|Mora)\b/i;

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot).toLowerCase();
}

function collect(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collect(path));
      continue;
    }
    files.push(path);
  }
  return files;
}

test("rendered pages and public files do not name the owner", () => {
  const hits: string[] = [];
  for (const extra of extraFiles) {
    const source = readFileSync(join(process.cwd(), extra), "utf8");
    if (namePattern.test(extra)) hits.push(`${extra} (filename)`);
    if (namePattern.test(source)) hits.push(extra);
  }
  for (const root of roots) {
    for (const path of collect(join(process.cwd(), root))) {
      const name = path.slice(path.lastIndexOf("/") + 1);
      if (namePattern.test(name)) hits.push(`${relative(process.cwd(), path)} (filename)`);
      if (!textExtensions.has(extensionOf(name)) || !statSync(path).isFile()) continue;
      const source = readFileSync(path, "utf8");
      if (namePattern.test(source)) hits.push(relative(process.cwd(), path));
    }
  }
  assert.deepEqual(hits, []);
});
