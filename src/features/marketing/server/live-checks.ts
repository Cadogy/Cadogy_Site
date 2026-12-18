import "server-only"

import { cacheLife } from "next/cache"

import { caseStudies } from "../content"
import { buildLiveSignals, parseMarketplaceRelease } from "../live-signals"

const TIMEOUT_MS = 15000
const SIDECAR_SLUG = "opencode-sidecar"
const SIDECAR_EXTENSION = "cadogy.opencode-sidecar"
const MARKETPLACE_QUERY =
  "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery"

const answers = async (url: string) => {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return response.ok
  } catch {
    return false
  }
}

const sidecarRelease = async () => {
  try {
    const response = await fetch(MARKETPLACE_QUERY, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json;api-version=7.2-preview.1",
      },
      body: JSON.stringify({
        filters: [{ criteria: [{ filterType: 7, value: SIDECAR_EXTENSION }] }],
        flags: 914,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return response.ok ? parseMarketplaceRelease(await response.json()) : null
  } catch {
    return null
  }
}

const liveSites = caseStudies.filter(
  (study) => study.website && !study.status && study.slug !== SIDECAR_SLUG
)

export async function getLiveSignals() {
  "use cache"
  cacheLife("hours")
  const [sites, release] = await Promise.all([
    Promise.all(
      liveSites.map(async (study) => ({
        name: study.name,
        href: `/work/${study.slug}`,
        up: study.website ? await answers(study.website) : false,
      }))
    ),
    sidecarRelease(),
  ])
  return buildLiveSignals({
    sites,
    sidecar: release ? { ...release, href: `/work/${SIDECAR_SLUG}` } : null,
  })
}
