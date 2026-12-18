import { describe, expect, it } from "vitest"

import { buildLiveSignals, parseMarketplaceRelease } from "./live-signals"

const marketplaceResponse = (version: string, lastUpdated: string) => ({
  results: [
    {
      extensions: [
        {
          versions: [{ version, lastUpdated }],
          statistics: [{ statisticName: "install", value: 157 }],
        },
      ],
    },
  ],
})

const sites = [
  { name: "PlayerBay", href: "/work/playerbay", up: true },
  { name: "Disciples Insurance", href: "/work/disciples-insurance", up: false },
  {
    name: "Oden Watches & Jewelry",
    href: "/work/oden-watches-jewelry",
    up: true,
  },
] as const

describe("parseMarketplaceRelease", () => {
  it("reads the latest version and when it shipped", () => {
    expect(
      parseMarketplaceRelease(
        marketplaceResponse("0.2.2", "2026-12-04T04:47:32.957Z")
      )
    ).toEqual({
      version: "0.2.2",
      releasedAt: new Date("2026-12-04T04:47:32.957Z"),
    })
  })

  it("gives nothing back for a response it doesn't recognize", () => {
    expect(parseMarketplaceRelease({ results: [] })).toBeNull()
    expect(parseMarketplaceRelease("not json")).toBeNull()
    expect(
      parseMarketplaceRelease(marketplaceResponse("0.2.2", "not a date"))
    ).toBeNull()
  })
})

describe("buildLiveSignals", () => {
  it("lists only the sites that answered, never a site as down", () => {
    const signals = buildLiveSignals({ sites, sidecar: null })

    expect(signals.map((signal) => signal.name)).toEqual([
      "PlayerBay",
      "Oden Watches & Jewelry",
    ])
    expect(signals.every((signal) => signal.detail === "Live")).toBe(true)
  })

  it("names Sidecar's current version and release date", () => {
    const signals = buildLiveSignals({
      sites: [],
      sidecar: {
        href: "/work/opencode-sidecar",
        version: "0.2.2",
        releasedAt: new Date("2026-12-04T04:47:32.957Z"),
      },
    })

    expect(signals).toEqual([
      {
        name: "Sidecar for OpenCode",
        href: "/work/opencode-sidecar",
        detail: "v0.2.2, Dec 4",
      },
    ])
  })
})
