// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
const $ = <T extends Element = HTMLElement>(selector: string) => host.querySelector(selector) as T | null;
const button = (text: string, scope: ParentNode = host) => [...scope.querySelectorAll("button")].find((b) => b.textContent?.trim().startsWith(text)) as HTMLButtonElement;
const pills = () => [...host.querySelectorAll(".as-row .as-pill")].map((p) => p.textContent);
const status = () => $('[role="status"]')!.textContent;
const press = (el: Element, detail = 1) => act(() => { el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail })); });

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<Home />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("logging moves", () => {
  it("Log next move logs in order, announces the next one, and stops when all are logged", () => {
    press(button("Log next move"));
    expect(pills()).toEqual(["Logged", "Next up", "To do"]);
    expect(status()).toBe("Logged Landing page. Next up: Essay.");
    expect($(".as-progress")!.getAttribute("aria-valuenow")).toBe("1");
    press(button("Log next move"));
    press(button("Log next move"));
    expect(status()).toContain("Every move in this file is logged.");
    expect(button("All moves logged").disabled).toBe(true);
    expect($(".as-side")!.textContent).toContain("3");
  });

  it("checkboxes log and unlog any move", () => {
    const boxes = () => [...host.querySelectorAll<HTMLInputElement>(".as-check input")];
    press(boxes()[2]);
    expect(pills()).toEqual(["Next up", "To do", "Logged"]);
    expect(status()).toBe("Logged Newsletter.");
    press(boxes()[2]);
    expect(pills()).toEqual(["Next up", "To do", "To do"]);
    expect(status()).toBe("Newsletter is back on the list.");
  });

  it("each campaign keeps its own progress", () => {
    press(button("Log next move"));
    press(button("Quiet Tools", $(".as-side")!));
    expect($("h1")!.textContent).toBe("Quiet Tools");
    expect(pills()[0]).toBe("Next up");
    press(button("Field Notes", $(".as-side")!));
    expect(pills()[0]).toBe("Logged");
  });
});

describe("campaign row on phones", () => {
  it("marks the edges that have more files past them as the row scrolls", () => {
    const strip = $(".as-lists")!;
    let left = 0;
    Object.defineProperty(strip, "scrollWidth", { configurable: true, get: () => 600 });
    Object.defineProperty(strip, "clientWidth", { configurable: true, get: () => 320 });
    Object.defineProperty(strip, "scrollLeft", { configurable: true, get: () => left });
    const scrollTo = (x: number) => { left = x; act(() => { strip.dispatchEvent(new Event("scroll")); }); };
    scrollTo(0);
    expect(strip.dataset.moreStart).toBeUndefined();
    expect(strip.dataset.moreEnd).toBe("true");
    scrollTo(140);
    expect(strip.dataset.moreStart).toBe("true");
    expect(strip.dataset.moreEnd).toBe("true");
    scrollTo(280);
    expect(strip.dataset.moreStart).toBe("true");
    expect(strip.dataset.moreEnd).toBeUndefined();
  });

  it("shows no fade when every file fits", () => {
    const strip = $(".as-lists")!;
    expect(strip.dataset.moreStart).toBeUndefined();
    expect(strip.dataset.moreEnd).toBeUndefined();
  });
});

describe("reset", () => {
  it("is disabled with nothing logged, offers Undo, and the toast closes on its own and on Escape", () => {
    vi.useFakeTimers();
    expect(button("Reset file").disabled).toBe(true);
    press(button("Log next move"));
    press(button("Reset file"), 0);
    expect(pills()[0]).toBe("Next up");
    expect(document.activeElement?.textContent).toBe("Undo");
    press(button("Undo"));
    expect(pills()[0]).toBe("Logged");
    press(button("Reset file"));
    act(() => { vi.advanceTimersByTime(6100); });
    expect($(".as-toast")).toBeNull();
    press(button("Log next move"));
    press(button("Reset file"));
    act(() => { $(".as-toast")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect($(".as-toast")).toBeNull();
  });
});

describe("batch Undo", () => {
  const sideButton = (title: string) => button(title, $(".as-side")!);
  const logged = () => pills().filter((pill) => pill === "Logged").length;

  it("consecutive resets restore together with one Undo", () => {
    vi.useFakeTimers();
    press(button("Log next move"));
    press(button("Log next move"));
    press(button("Reset file"));
    act(() => { vi.advanceTimersByTime(4000); });
    press(sideButton("Quiet Tools"));
    press(button("Log next move"));
    press(button("Reset file"));
    expect(logged()).toBe(0);
    expect($(".as-toast span")!.textContent).toBe("Reset 2 files");
    expect(button("Undo").getAttribute("aria-label")).toBe("Undo reset of 2 files");
    // The second reset restarted the 6 s window: 4 s later it is still open.
    act(() => { vi.advanceTimersByTime(4000); });
    press(button("Undo"));
    expect($(".as-toast")).toBeNull();
    expect(status()).toBe("Restored the logged moves in 2 files.");
    expect(logged()).toBe(1);
    press(sideButton("Field Notes"));
    expect(logged()).toBe(2);
  });

  it("keyboard remove focuses Undo; Undo returns to Reset file, Escape to Log next move", () => {
    press(button("Log next move"));
    press(button("Reset file"), 0);
    expect(document.activeElement).toBe(button("Undo"));
    press(button("Undo"), 0);
    expect(logged()).toBe(1);
    expect(document.activeElement).toBe(button("Reset file"));
    press(button("Reset file"), 0);
    act(() => { $(".as-toast")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect($(".as-toast")).toBeNull();
    expect(document.activeElement).toBe(button("Log next move"));
  });
});
