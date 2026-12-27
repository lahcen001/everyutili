import { TOOLS } from "@/config/tools";
import { toolLabel } from "@/lib/toolLabel";

type ToolMessages = Record<string, { h1?: string; subheading?: string; keywords?: string[] }>;

/**
 * The messages sent to the browser. How-to steps, FAQs and SEO text are already in the server-rendered HTML,
 * so shipping them for every tool on every page only made each page 0.5 to 1 MB heavier.
 * Client components need just the name, one-line description and search keywords.
 */
export function clientMessages(messages: Record<string, unknown>, locale: string): Record<string, unknown> {
  const all = (messages.tools ?? {}) as ToolMessages;
  const tools = Object.fromEntries(
    TOOLS.map((tool) => {
      const m = all[tool.slug];
      return [tool.slug, { shortName: toolLabel(tool, locale, m?.h1), keywords: m?.keywords ?? [] }];
    })
  );
  return { ...messages, tools };
}
