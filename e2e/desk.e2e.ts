import type { Page } from "@playwright/test";
import { expect, open, ready, test } from "./fixtures";

/** A page is settled when React controls it and its stylesheet is applied. */
async function settled(page: Page) {
  await page.waitForFunction(
    () =>
      document.readyState === "complete" &&
      [...document.querySelectorAll("link[rel=stylesheet]")].every(
        (link) => (link as HTMLLinkElement).sheet,
      ),
  );
  await ready(page);
}

const overview = (page: Page) => page.getByRole("region", { name: "All campaigns" });
const sequence = (page: Page, title: string) => page.getByRole("list", { name: `${title} sequence` });
const FIELD = "Field Notes for a Solo Empire";
const QUIET = "Quiet Tools";
const logNext = (page: Page) => page.getByRole("button", { name: /Log next move|All moves logged/ });
const toast = (page: Page) => page.getByRole("group", { name: "Undo reset" });
const card = (page: Page) => page.getByText("moves logged in this file").locator("..");

test("log the moves one by one: status, progress bar, overview and sidebar agree", async ({
  page,
}) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(FIELD);
  await expect(card(page)).toContainText("0 of 3");
  await expect(page.getByRole("button", { name: "Reset file" })).toBeDisabled();
  const rows = sequence(page, FIELD).getByRole("listitem");
  await expect(rows.nth(0)).toContainText("Next up");
  await expect(overview(page)).toContainText("Not started");

  await logNext(page).click();
  await expect(card(page)).toContainText("1 of 3");
  await expect(page.getByRole("progressbar", { name: "Moves logged" })).toHaveAttribute("aria-valuenow", "1");
  await expect(rows.nth(0)).toContainText("Logged");
  await expect(rows.nth(1)).toContainText("Next up");
  await expect(rows.nth(2)).toContainText("To do");
  await expect(page.getByText("Logged Landing page. Next up: Essay.")).toBeAttached();
  await expect(overview(page)).toContainText("1 of 3 moves logged");
  await expect(overview(page)).toContainText("Next: Essay");
  await expect(overview(page)).toContainText("In progress");
  // The sidebar (hidden on phones) counts the same moves.
  await expect(page.locator(".as-lists li", { hasText: FIELD }).locator(".as-count")).toHaveText("1");

  await logNext(page).click();
  await logNext(page).click();
  await expect(card(page)).toContainText("3 of 3");
  await expect(page.getByText("Logged Newsletter. Every move in this file is logged.")).toBeAttached();
  await expect(page.getByRole("button", { name: "All moves logged" })).toBeDisabled();
  await expect(overview(page)).toContainText("All logged");
  await expect(overview(page)).toContainText("Every move logged");
  await settled(page);
});

test("ticking out of order moves nothing else; unticking puts a move back", async ({ page }) => {
  await open(page);
  const newsletter = page.getByRole("checkbox", { name: "Logged: Newsletter" });
  await newsletter.check({ force: true });
  await expect(card(page)).toContainText("1 of 3");
  // Landing page is still the next open move.
  await expect(overview(page)).toContainText("Next: Landing page");
  const rows = sequence(page, FIELD).getByRole("listitem");
  await expect(rows.nth(2)).toContainText("Logged");
  await expect(rows.nth(0)).toContainText("Next up");
  await newsletter.uncheck({ force: true });
  await expect(card(page)).toContainText("0 of 3");
  await expect(page.getByText("Newsletter is back on the list.")).toBeAttached();
  await settled(page);
});

test("each campaign keeps its own progress while you switch", async ({ page }) => {
  await open(page);
  await logNext(page).click();
  await logNext(page).click();
  await overview(page).getByRole("button", { name: QUIET }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(QUIET);
  await expect(page.getByText("For independent makers choosing less noise")).toBeVisible();
  await expect(card(page)).toContainText("0 of 3");
  await expect(sequence(page, QUIET).getByRole("listitem").nth(1)).toContainText("Demo script");
  await overview(page).getByRole("button", { name: FIELD }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(FIELD);
  await expect(card(page)).toContainText("2 of 3");
  await expect(overview(page)).toContainText("Next: Newsletter");
  await settled(page);
});

test("Reset file and Undo: one reset, two resets in one batch, and the toast timing out", async ({
  page,
}) => {
  await page.clock.install();
  await open(page);
  await logNext(page).click();
  await logNext(page).click();
  await page.getByRole("button", { name: "Reset file" }).click();
  await expect(card(page)).toContainText("0 of 3");
  await expect(toast(page)).toContainText("Logged moves cleared");
  await toast(page).getByRole("button", { name: "Undo" }).click();
  await expect(card(page)).toContainText("2 of 3");
  await expect(toast(page)).toHaveCount(0);

  // Reset Field Notes, then log one move in Quiet Tools and reset it: one Undo brings both back.
  await page.getByRole("button", { name: "Reset file" }).click();
  await overview(page).getByRole("button", { name: QUIET }).click();
  await logNext(page).click();
  await page.getByRole("button", { name: "Reset file" }).click();
  await expect(toast(page)).toContainText("Logged moves cleared in 2 files");
  await toast(page).getByRole("button", { name: "Undo reset of 2 files" }).click();
  await expect(card(page)).toContainText("1 of 3");
  await overview(page).getByRole("button", { name: FIELD }).click();
  await expect(card(page)).toContainText("2 of 3");

  // After six seconds the toast goes and the reset can no longer be undone.
  // The clock stands still between the steps, so a toast that stays longer fails here.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.getByRole("button", { name: "Reset file" }).click();
  await expect(toast(page)).toBeVisible();
  await page.clock.runFor(5500);
  await expect(toast(page)).toBeVisible();
  await page.clock.runFor(1000);
  await expect(toast(page)).toHaveCount(0);
  await page.clock.resume();
  await expect(card(page)).toContainText("0 of 3");
  await settled(page);
});

test("keyboard only: reset by Enter lands on Undo, Escape closes it and focus is kept", async ({
  page,
}) => {
  await open(page);
  await logNext(page).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(card(page)).toContainText("2 of 3");
  await page.getByRole("button", { name: "Reset file" }).focus();
  await page.keyboard.press("Enter");
  await expect(toast(page).getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card(page)).toContainText("2 of 3");
  // Back on Reset file, which works again.
  await expect(page.getByRole("button", { name: "Reset file" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(toast(page).getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toast(page)).toHaveCount(0);
  await expect(card(page)).toContainText("0 of 3");
  await expect(logNext(page)).toBeFocused();
  await settled(page);
});

test("nothing is saved: a reload starts clean", async ({ page }) => {
  await open(page);
  await logNext(page).click();
  await expect(card(page)).toContainText("1 of 3");
  await page.reload();
  await settled(page);
  await expect(card(page)).toContainText("0 of 3");
  await expect(overview(page).getByRole("button", { name: FIELD })).toContainText("Not started");
});

test("security headers, and a real 404 page", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("<h1");
});

test.describe("the 404 page in the browser", () => {
  test.use({ missing: "/no-such-page" });
  test("it renders without errors or sideways scrolling", async ({ page }) => {
    const answer = await page.goto("/no-such-page");
    expect(answer?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
