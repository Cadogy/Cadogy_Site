import { z } from "zod"

export type LiveSignal = {
  readonly name: string
  readonly href: string
  readonly detail: string
}

export type Release = { readonly version: string; readonly releasedAt: Date }

const marketplaceSchema = z.object({
  results: z
    .array(
      z.object({
        extensions: z
          .array(
            z.object({
              versions: z
                .array(
                  z.object({
                    version: z.string().min(1),
                    lastUpdated: z.coerce.date(),
                  })
                )
                .min(1),
            })
          )
          .min(1),
      })
    )
    .min(1),
})

export const parseMarketplaceRelease = (data: unknown): Release | null => {
  const parsed = marketplaceSchema.safeParse(data)
  if (!parsed.success) return null
  const latest = parsed.data.results[0]?.extensions[0]?.versions[0]
  if (!latest || Number.isNaN(latest.lastUpdated.getTime())) return null
  return { version: latest.version, releasedAt: latest.lastUpdated }
}

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

export const buildLiveSignals = ({
  sites,
  sidecar,
}: {
  sites: readonly { name: string; href: string; up: boolean }[]
  sidecar: (Release & { href: string }) | null
}): readonly LiveSignal[] => [
  ...sites
    .filter((site) => site.up)
    .map((site) => ({ name: site.name, href: site.href, detail: "Live" })),
  ...(sidecar
    ? [
        {
          name: "Sidecar for OpenCode",
          href: sidecar.href,
          detail: `v${sidecar.version}, ${shortDate.format(sidecar.releasedAt)}`,
        },
      ]
    : []),
]
