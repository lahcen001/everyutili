// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/i18n/routing", () => ({
  routing: { locales: ["ar", "de", "en", "es", "fr", "hi", "id", "it", "ja", "pt", "ru", "zh-CN"] },
  defaultLocale: "en",
}));

import { getToolBySlug } from "@/config/tools";
import { getGameTools, isGameTool } from "@/lib/games";
import { buildCollectionSchema, buildWebApplicationSchema, buildWebSiteSchema } from "@/lib/schema";
import { generateToolMetadata } from "@/lib/seo";
import type { LocalizedToolContent } from "@/lib/tool-content";

const content = (seoTitle: string): LocalizedToolContent =>
  ({ seoTitle, metaDescription: "d", h1: "h", subheading: "s", keywords: [], howTo: [], faq: [] }) as unknown as LocalizedToolContent;

describe("games", () => {
  it("lists the new games and leaves out the skill trainers", () => {
    const slugs = getGameTools().map((t) => t.slug);
    for (const s of ["sudoku", "block-stacker", "minesweeper", "tic-tac-toe", "connect-four", "sliding-puzzle", "snake-game"]) expect(slugs).toContain(s);
    expect(slugs).not.toContain("typing-speed-test");
    expect(isGameTool("json-formatter")).toBe(false);
  });
  it("marks games as GameApplication and other tools as utilities", () => {
    const game = buildWebApplicationSchema(getToolBySlug("sudoku")!, content("t"), "en");
    const util = buildWebApplicationSchema(getToolBySlug("json-formatter")!, content("t"), "en");
    expect(game.applicationCategory).toBe("GameApplication");
    expect(util.applicationCategory).toBe("UtilitiesApplication");
  });
});

describe("structured data", () => {
  it("describes the site and a list page with absolute, localized URLs", () => {
    const site = buildWebSiteSchema("ja", "x");
    expect(site["@type"]).toBe("WebSite");
    expect(site.url).toMatch(/\/ja$/);
    const [page, crumbs] = buildCollectionSchema("de", "/games", "Spiele", "d", "Start", [{ name: "Sudoku", path: "/tools/focus-study/sudoku" }]);
    expect(page["@type"]).toBe("CollectionPage");
    expect(page.mainEntity.itemListElement[0].url).toMatch(/^https?:\/\/.+\/de\/tools\/focus-study\/sudoku$/);
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(crumbs.itemListElement[1].item).toMatch(/\/de\/games$/);
  });
});

describe("page titles", () => {
  const tool = getToolBySlug("sudoku")!;
  it("keeps the brand suffix on short titles and drops it when the title would pass 60 characters", () => {
    expect(generateToolMetadata(tool, content("Short title"), "en").title).toBe("Short title");
    const long = "A".repeat(55);
    expect(generateToolMetadata(tool, content(long), "en").title).toEqual({ absolute: long });
  });
});
