import { afterEach, expect, it, vi } from "vitest";
import e2e from "../e2e/playwright.config";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function configFor(distDir: string) {
  vi.stubEnv("NEXT_DIST_DIR", distDir);
  return (await import("../next.config")).default;
}

it("builds the browser tests outside the folder npm run start serves", async () => {
  const server = e2e.webServer as { env: Record<string, string> };
  const config = await configFor(server.env.NEXT_DIST_DIR);
  expect(config.distDir).toBe(".next/e2e");
  expect(config.typescript?.tsconfigPath).toBe("tsconfig.e2e.json");
});

it("never lets the build empty any other folder", async () => {
  const config = await configFor("e2e");
  expect(config.distDir).toBe(".next");
  expect(config.typescript?.tsconfigPath).toBe("tsconfig.json");
});
