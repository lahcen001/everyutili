import { routing } from "@/i18n/routing";
import { buildLocaleSitemap, XML_HEADERS } from "@/lib/sitemap";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ file: `${locale}.xml` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const locale = routing.locales.find((l) => `${l}.xml` === file);
  if (!locale) return new Response("Not found", { status: 404 });
  return new Response(buildLocaleSitemap(locale), { headers: XML_HEADERS });
}
