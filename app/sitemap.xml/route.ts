import { buildSitemapIndex, XML_HEADERS } from "@/lib/sitemap";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildSitemapIndex(), { headers: XML_HEADERS });
}
