// Browser workflow tests: gets Chromium when it is missing, then runs Playwright. Part of `npm test`, so CI runs it.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const cli = join(dirname(createRequire(import.meta.url).resolve("@playwright/test/package.json")), "cli.js");
function playwright(...args) {
  // Other projects on the machine keep their browsers in the shared cache.
  const { status } = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit", env: { ...process.env, PLAYWRIGHT_SKIP_BROWSER_GC: "1" } });
  return status ?? 1;
}
const installed = playwright("install", "--only-shell", "chromium");
if (installed !== 0) process.exit(installed);
// The build for these tests goes to .next/e2e, and Next points the tracked next-env.d.ts at it. Only those paths are
// turned back, so an edit made during the run stays. Ctrl+C ends Playwright first, then this still runs.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {});
const status = playwright("test", "--config", "e2e/playwright.config.ts", ...process.argv.slice(2));
const types = readFileSync("next-env.d.ts", "utf8");
if (types.includes(".next/e2e/")) writeFileSync("next-env.d.ts", types.replaceAll(".next/e2e/", ".next/"));
process.exit(status);
