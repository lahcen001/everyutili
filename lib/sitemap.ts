import { CATEGORIES, TOOLS } from "@/config/tools";
import { defaultLocale, routing } from "@/i18n/routing";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://everyutili.com";

/**
 * Date of the last content change. A fixed date (instead of "now") keeps the sitemap stable between
 * builds, so search engines only see a change when we bump this on a real update.
 */
const LAST_CONTENT_UPDATE = "2026-12-27";

/** Every indexable page, as a path without the language prefix. */
export function sitemapPaths(): string[] {
  return [
    "",
    "/games",
    "/extension",
    "/privacy",
    ...CATEGORIES.map((c) => `/tools/${c}`),
    ...TOOLS.map((t) => `/tools/${t.category}/${t.slug}`),
  ];
}

/** /sitemap.xml: a short index with one sitemap per language (all languages in one file was 3 MB). */
export function buildSitemapIndex(): string {
  const items = routing.locales.map((l) => `<sitemap><loc>${SITE_URL}/sitemaps/${l}.xml</loc><lastmod>${LAST_CONTENT_UPDATE}</lastmod></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join("\n")}\n</sitemapindex>\n`;
}

/** /sitemaps/<locale>.xml: every page in that language, each with links to its other language versions. */
export function buildLocaleSitemap(locale: string): string {
  const urls = sitemapPaths().map((path) => {
    const alternates = [...routing.locales.map((l) => [l, l]), ["x-default", defaultLocale]]
      .map(([lang, l]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}/${l}${path}"/>`)
      .join("");
    return `<url><loc>${SITE_URL}/${locale}${path}</loc><lastmod>${LAST_CONTENT_UPDATE}</lastmod>${alternates}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

export const XML_HEADERS = { "Content-Type": "application/xml; charset=utf-8" };
