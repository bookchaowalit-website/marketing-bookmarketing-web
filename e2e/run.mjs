// Browser workflow tests: gets Chromium when it is missing, then runs Playwright. Part of `npm test`, so CI runs it.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const cli = join(dirname(createRequire(import.meta.url).resolve("@playwright/test/package.json")), "cli.js");
let running;
let stopped = false;
// Stopping this script stops Playwright too, and never counts as passed. It still tidies up below.
// Playwright runs in a process group of its own, so a signal to our whole group reaches it only through here.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {
  stopped = true;
  running?.kill("SIGINT"); // the one signal on which Playwright also stops the site it started
});
function playwright(...args) {
  if (stopped) return Promise.resolve(1);
  // Other projects on the machine keep their browsers in the shared cache.
  running = spawn(process.execPath, [cli, ...args], { stdio: "inherit", detached: true, env: { ...process.env, PLAYWRIGHT_SKIP_BROWSER_GC: "1" } });
  return new Promise((resolve) => {
    running.on("error", () => resolve(1));
    running.on("exit", (code) => resolve(stopped ? 1 : (code ?? 1)));
  });
}
const installed = await playwright("install", "--only-shell", "chromium");
if (installed !== 0) process.exit(installed);
// The build for these tests goes to .next/e2e, and Next points its two import lines in the tracked next-env.d.ts at it.
// Only those two lines are turned back, so an edit made during the run stays.
const status = await playwright("test", "--config", "e2e/playwright.config.ts", ...process.argv.slice(2));
const types = readFileSync("next-env.d.ts", "utf8");
const back = types.replace(/^import "\.\/\.next\/e2e\/types\/(routes|root-params)\.d\.ts";$/gm, 'import "./.next/types/$1.d.ts";');
if (back !== types) writeFileSync("next-env.d.ts", back);
process.exit(status);
