import { afterEach, expect, it, vi } from "vitest";
import e2e from "../e2e/playwright.config";

afterEach(() => vi.unstubAllEnvs());

it("builds the browser tests outside the folder npm run start serves", async () => {
  const server = e2e.webServer as { env: Record<string, string> };
  expect(server.env.NEXT_DIST_DIR).toBeTruthy();
  vi.stubEnv("NEXT_DIST_DIR", server.env.NEXT_DIST_DIR);
  const { default: config } = await import("../next.config");
  expect(config.distDir).toBe(server.env.NEXT_DIST_DIR);
  expect(config.distDir).not.toBe(".next");
});
