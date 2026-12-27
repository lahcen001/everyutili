import { defaultLocale } from "@/i18n/routing";

/**
 * The name shown on cards, links and breadcrumbs. English uses the short label from config/tools.ts;
 * every other language uses the page's own translated heading, so link text matches the page it opens.
 */
export function toolLabel(tool: { shortName: string }, locale: string, translatedHeading?: string): string {
  return locale === defaultLocale || !translatedHeading ? tool.shortName : translatedHeading;
}
