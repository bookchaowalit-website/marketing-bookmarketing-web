import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const text = (html: string) => html.replace(/<!-- -->/g, "");

describe("home page on the App shell", () => {
  const html = text(renderToString(<Home />));

  it("opens the first campaign file with nothing logged and the synthetic-data notice", () => {
    expect(html).toContain('class="as"');
    expect(html).toContain("<h1>Field Notes for a Solo Empire</h1>");
    expect(html).toContain("0 of 3");
    expect(html).toMatch(/data-tone="amber"[^>]*>Next up</);
    expect(html).not.toContain(">Logged<");
    expect(html).toContain("synthetic design studies, not live analytics");
    expect(html).not.toMatch(/ISSUE 04|CAMPAIGN FILES/);
  });

  it("lists every campaign, has one filled button and a footer back to the hub", () => {
    for (const title of ["Field Notes for a Solo Empire", "Quiet Tools", "The Maker Log"]) expect(html).toContain(title);
    expect(html.match(/class="as-button"/g)).toHaveLength(1);
    expect(html).toContain('href="https://bookchaowalit.com/"');
  });

  it("says what the tool is for before the campaign title", () => {
    const intro = '<p class="bm-intro">Walk through how one idea goes out across three channels, one step at a time: pick a sample campaign and tick off each move.</p>';
    expect(html).toContain(intro);
    expect(html.indexOf(intro)).toBeLessThan(html.indexOf("<h1>"));
  });

  it("keeps Reset file in the progress card, not next to Log next move", () => {
    const tools = html.match(/<div class="as-tools">.*?<\/div>/)![0];
    expect(tools).toContain("Log next move");
    expect(tools).not.toContain("Reset file");
    expect(html).toMatch(/<div class="as-progress-card">(?:(?!<ol).)*Reset file<\/button>/);
  });
});

describe("robots and sitemap", () => {
  it("use marketing.bookchaowalit.com", () => {
    expect(robots().sitemap).toBe("https://marketing.bookchaowalit.com/sitemap.xml");
    expect(sitemap()[0].url).toBe("https://marketing.bookchaowalit.com/");
  });
});
