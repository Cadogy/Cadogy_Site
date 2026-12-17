import { buildSitemap, sitemapXml } from "@/lib/seo/sitemap"

export async function GET() {
  return new Response(sitemapXml(await buildSitemap()), {
    headers: { "Content-Type": "application/xml" },
  })
}
