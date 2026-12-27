// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/i18n/routing", () => ({
  routing: { locales: ["ar", "de", "en", "es", "fr", "hi", "id", "it", "ja", "pt", "ru", "zh-CN"] },
  defaultLocale: "en",
}));

import { TOOLS } from "@/config/tools";
import { buildLocaleSitemap, buildSitemapIndex, sitemapPaths } from "@/lib/sitemap";

describe("sitemap", () => {
  it("indexes one sitemap per language", () => {
    const locs = [...buildSitemapIndex().matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(12);
    expect(locs.some((l) => l.endsWith("/sitemaps/zh-CN.xml"))).toBe(true);
  });
  it("lists every page once, with all language versions", () => {
    const xml = buildLocaleSitemap("ja");
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(new Set(locs).size).toBe(sitemapPaths().length);
    expect(locs.length).toBe(TOOLS.length + 7 + 4);
    expect(locs.every((l) => l.includes("/ja"))).toBe(true);
    expect(xml.match(/hreflang=/g)).toHaveLength(locs.length * 13);
  });
});
