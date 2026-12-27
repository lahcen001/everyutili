// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/i18n/routing", () => ({ routing: { locales: ["en"] }, defaultLocale: "en" }));

import { TOOLS, getToolBySlug } from "@/config/tools";
import { clientMessages } from "@/lib/clientMessages";
import { toolLabel } from "@/lib/toolLabel";

const dir = path.join(process.cwd(), "messages");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const load = (f: string) => JSON.parse(readFileSync(path.join(dir, f), "utf-8"));
const en = load("en.json");

describe("search titles", () => {
  for (const file of files) {
    const m = load(file);
    it(`${file}: titles are unique, short enough and free of filler`, () => {
      const titles = [...TOOLS.map((t) => m.tools[t.slug].seoTitle as string), ...Object.values(m.categories as Record<string, { metaTitle: string }>).map((c) => c.metaTitle)];
      expect(new Set(titles).size).toBe(titles.length);
      for (const t of titles) {
        expect(t.length, t).toBeLessThanOrEqual(65);
        expect(t).not.toMatch(/100\s?[%٪]|—/);
      }
    });
    if (file !== "en.json")
      it(`${file}: titles are translated`, () => {
        for (const t of TOOLS) expect(m.tools[t.slug].seoTitle, t.slug).not.toBe(en.tools[t.slug].seoTitle);
      });
  }
});

describe("client messages", () => {
  const tool = getToolBySlug("merge-pdf")!;
  const es = load("es.json");
  it("keeps names and keywords but leaves page copy on the server", () => {
    const slim = clientMessages(es, "es") as { tools: Record<string, object>; site: object };
    expect(Object.keys(slim.tools)).toHaveLength(TOOLS.length);
    expect(slim.tools["merge-pdf"]).toEqual({ shortName: es.tools["merge-pdf"].h1, keywords: es.tools["merge-pdf"].keywords });
    expect(slim.site).toEqual(es.site);
    expect(JSON.stringify(slim).length).toBeLessThan(JSON.stringify(es).length / 5);
  });
  it("uses the short English label in English and the translated heading elsewhere", () => {
    expect(toolLabel(tool, "en", "Merge PDF Files")).toBe("Merge PDF");
    expect(toolLabel(tool, "es", "Unir PDF")).toBe("Unir PDF");
  });
});
