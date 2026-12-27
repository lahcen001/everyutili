import type { ToolConfig } from "@/config/tools";
import { isGameTool } from "@/lib/games";
import type { LocalizedToolContent } from "@/lib/tool-content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://everyutili.com";

/**
 * JSON-LD builders are locale-aware: they take the current locale plus the
 * localized tool content (fetched via lib/tool-content.ts from
 * messages/<locale>.json) rather than reading translatable strings off
 * ToolConfig directly, since that content no longer lives there. Structural
 * fields (slug, category, name) still come from ToolConfig.
 */

export function buildWebApplicationSchema(
  tool: ToolConfig,
  content: LocalizedToolContent,
  locale: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: content.h1,
    url: `${SITE_URL}/${locale}/tools/${tool.category}/${tool.slug}`,
    inLanguage: locale,
    applicationCategory: isGameTool(tool.slug) ? "GameApplication" : "UtilitiesApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0.00",
      priceCurrency: "USD",
    },
    description: content.metaDescription,
  };
}

export function buildHowToSchema(
  tool: ToolConfig,
  content: LocalizedToolContent,
  locale: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: content.h1,
    inLanguage: locale,
    step: content.howTo.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function buildFaqSchema(content: LocalizedToolContent, locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: content.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  tool: ToolConfig,
  locale: string,
  categoryLabel: string,
  homeLabel: string,
  toolName: string = tool.name
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    inLanguage: locale,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: `${SITE_URL}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryLabel,
        item: `${SITE_URL}/${locale}/tools/${tool.category}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: toolName,
        item: `${SITE_URL}/${locale}/tools/${tool.category}/${tool.slug}`,
      },
    ],
  };
}

/** The site itself, shown once on each home page. */
export function buildWebSiteSchema(locale: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "EveryUtili",
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    description,
  };
}

/** A list page (a category or the games page): the page, the tools on it, and where it sits in the site. */
export function buildCollectionSchema(
  locale: string,
  path: string,
  name: string,
  description: string,
  homeLabel: string,
  items: { name: string; path: string }[]
) {
  const url = `${SITE_URL}/${locale}${path}`;
  const page = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: `${SITE_URL}/${locale}${item.path}`,
      })),
    },
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    inLanguage: locale,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: homeLabel, item: `${SITE_URL}/${locale}` },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
  return [page, crumbs] as const;
}
