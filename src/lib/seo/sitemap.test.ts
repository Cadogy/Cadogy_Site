// @vitest-environment node
import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/wordpress-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/wordpress-api")>()),
  getAllPosts: async () => [
    {
      slug: "stripe-webhooks",
      modified_gmt: "2026-11-25T05:00:00",
      _embedded: {
        "wp:featuredmedia": [
          { source_url: "https://wp.example.com/uploads/cover.webp" },
        ],
      },
    },
  ],
  getCategories: async () => [
    { slug: "payments", count: 1 },
    { slug: "culture", count: 0 },
  ],
}))

const { buildSitemap: sitemap, sitemapXml } = await import("./sitemap")

describe("sitemap", () => {
  it("lists every article with its last change and cover image", async () => {
    const entries = await sitemap()
    const article = entries.find((entry) =>
      entry.url.endsWith("/articles/stripe-webhooks")
    )

    expect(article).toMatchObject({
      lastModified: new Date("2026-11-25T05:00:00Z"),
      images: ["https://wp.example.com/uploads/cover.webp"],
    })
  })

  it("includes case studies with their product image", async () => {
    const entries = await sitemap()
    const study = entries.find((entry) => entry.url.endsWith("/work/playerbay"))

    expect(study?.images?.[0]).toMatch(/^https:\/\/.+\/images\/studio\//)
  })

  it("lists topics that have articles, and never empty ones", async () => {
    const urls = (await sitemap()).map((entry) => entry.url)

    expect(
      urls.some((url) => url.endsWith("/articles/category/payments"))
    ).toBe(true)
    expect(urls.some((url) => url.endsWith("/articles/category/culture"))).toBe(
      false
    )
  })

  it("never lists a page twice", async () => {
    const urls = (await sitemap()).map((entry) => entry.url)

    expect(new Set(urls).size).toBe(urls.length)
  })
})

describe("sitemap XML", () => {
  it("writes each page with its images, last change and priority", () => {
    expect(
      sitemapXml([
        {
          url: "https://cadogy.com/articles/a",
          lastModified: new Date("2026-11-25T05:00:00Z"),
          priority: 0.6,
          images: ["https://wp.example.com/a.webp"],
        },
      ])
    ).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url>
<loc>https://cadogy.com/articles/a</loc>
<image:image>
<image:loc>https://wp.example.com/a.webp</image:loc>
</image:image>
<lastmod>2026-11-25T05:00:00.000Z</lastmod>
<priority>0.6</priority>
</url>
</urlset>
`)
  })

  it("leaves out details a page doesn't have", () => {
    const xml = sitemapXml([{ url: "https://cadogy.com/work", priority: 0.9 }])

    expect(xml).toContain(
      `<url>
<loc>https://cadogy.com/work</loc>
<priority>0.9</priority>
</url>`
    )
  })

  it("escapes characters that would break the XML", () => {
    const xml = sitemapXml([
      {
        url: "https://cadogy.com/?a=1&b=<2>",
        priority: 0.5,
        images: ["https://wp.example.com/a.webp?w=1&h=2"],
      },
    ])

    expect(xml).toContain("<loc>https://cadogy.com/?a=1&amp;b=&lt;2&gt;</loc>")
    expect(xml).toContain("a.webp?w=1&amp;h=2</image:loc>")
  })
})
