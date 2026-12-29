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
// A build into another folder makes Next point these two tracked files at it: put them back afterwards.
const kept = ["next-env.d.ts", "tsconfig.json"].map((file) => [file, readFileSync(file)]);
const status = playwright("test", "--config", "e2e/playwright.config.ts", ...process.argv.slice(2));
for (const [file, content] of kept) writeFileSync(file, content);
process.exit(status);
