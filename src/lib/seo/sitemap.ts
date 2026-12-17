import { caseStudies } from "@/features/marketing/content"

import { absoluteUrl } from "@/config/site"
import {
  featuredImageOf,
  getAllPosts,
  getCategories,
} from "@/lib/wordpress-api"

type SitemapEntry = {
  readonly url: string
  readonly priority: number
  readonly lastModified?: Date
  readonly images?: readonly string[]
}

const STATIC_ROUTES = [
  { path: "/", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/work", priority: 0.9 },
  { path: "/who-we-are", priority: 0.8 },
  { path: "/contact", priority: 0.8 },
  { path: "/articles", priority: 0.7 },
  { path: "/policies/privacy-policy", priority: 0.2 },
  { path: "/policies/terms-of-use", priority: 0.2 },
] as const

const safely = async <T>(load: () => Promise<T[]>): Promise<T[]> => {
  try {
    return await load()
  } catch (error) {
    console.error("Sitemap source failed", error)
    return []
  }
}

export const buildSitemap = async (): Promise<readonly SitemapEntry[]> => {
  const [posts, categories] = await Promise.all([
    safely(getAllPosts),
    safely(getCategories),
  ])

  return [
    ...STATIC_ROUTES.map(({ path, priority }) => ({
      url: absoluteUrl(path),
      priority,
    })),
    ...caseStudies.map((study) => ({
      url: absoluteUrl(`/work/${study.slug}`),
      priority: 0.8,
      images: [absoluteUrl(study.image)],
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/articles/${post.slug}`),
      lastModified: new Date(`${post.modified_gmt}Z`),
      priority: 0.6,
      images: [absoluteUrl(featuredImageOf(post))],
    })),
    ...categories
      .filter((category) => category.count > 0)
      .map((category) => ({
        url: absoluteUrl(`/articles/category/${category.slug}`),
        priority: 0.4,
      })),
  ]
}

const XML_ENTITIES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
}

const escapeXml = (text: string) =>
  text.replace(/[&<>]/g, (character) => XML_ENTITIES[character] ?? character)

const imageXml = (image: string) => [
  "<image:image>",
  `<image:loc>${escapeXml(image)}</image:loc>`,
  "</image:image>",
]

const entryXml = ({
  url,
  images = [],
  lastModified,
  priority,
}: SitemapEntry) => [
  "<url>",
  `<loc>${escapeXml(url)}</loc>`,
  ...images.flatMap(imageXml),
  ...(lastModified ? [`<lastmod>${lastModified.toISOString()}</lastmod>`] : []),
  `<priority>${priority}</priority>`,
  "</url>",
]

export const sitemapXml = (entries: readonly SitemapEntry[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.flatMap(entryXml),
    "</urlset>",
    "",
  ].join("\n")
