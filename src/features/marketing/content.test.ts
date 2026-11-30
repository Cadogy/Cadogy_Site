import { describe, expect, it } from "vitest"

import { siteConfig } from "@/config/site"

import * as content from "./content"

const PITCH =
  /AI[- ]accelerated|accelerated by AI|AI at every|AI-native|AI-powered delivery|\bwe use AI\b/i

describe("marketing copy", () => {
  it("never pitches our own use of AI anywhere in the site copy", () => {
    expect(JSON.stringify(content)).not.toMatch(PITCH)
    expect(JSON.stringify(siteConfig)).not.toMatch(PITCH)
  })

  it("says dispute refunds don't share the full-refund key", () => {
    const playerbay = JSON.stringify(
      content.caseStudies.find((study) => study.slug === "playerbay")
    )
    expect(playerbay).not.toContain("Every way of refunding an order")
    expect(playerbay).toContain(
      "Every way of fully refunding an order outside a dispute shares the same key"
    )
  })
})
