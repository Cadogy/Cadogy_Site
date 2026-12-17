// @vitest-environment node
import { existsSync } from "node:fs"
import path from "node:path"
import { isStaticMetadataFile } from "next/dist/lib/metadata/is-metadata-route"
import { describe, expect, it, vi } from "vitest"

import nextConfig from "../../../next.config"

vi.mock("@/lib/wordpress-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/wordpress-api")>()),
  getAllPosts: async () => [
    { slug: "stripe-webhooks", modified_gmt: "2026-11-25T05:00:00" },
  ],
  getCategories: async () => [],
}))

const { GET } = await import("./route")

const APP = path.resolve(import.meta.dirname, "..")

describe("the sitemap search engines fetch", () => {
  it("is XML that lists published articles", async () => {
    const response = await GET()

    expect(response.headers.get("content-type")).toBe("application/xml")
    expect(await response.text()).toContain("/articles/stripe-webhooks</loc>")
  })

  it("is served at /sitemap.xml from a path Vercel can refresh", async () => {
    const rewrites = await nextConfig.rewrites?.()

    expect(rewrites).toContainEqual({
      source: "/sitemap.xml",
      destination: "/page-index.xml",
    })
    expect(isStaticMetadataFile("/page-index.xml")).toBe(false)
  })

  it.each(["sitemap.ts", "sitemap.xml", "sitemap.xml/route.ts"])(
    "has no app/%s, which would be frozen at deploy time",
    (file) => {
      expect(existsSync(path.join(APP, file))).toBe(false)
    }
  )
})
