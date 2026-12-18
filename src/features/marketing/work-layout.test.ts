import { describe, expect, it } from "vitest"

import { filterWork, layoutWork, workFilterOf } from "./work-layout"

const study = (slug: string, relationship: "Our product" | "Client work") => ({
  slug,
  relationship,
})

const ALL = [
  study("a", "Our product"),
  study("b", "Our product"),
  study("c", "Client work"),
  study("d", "Client work"),
  study("e", "Client work"),
]

const sizesOf = (count: number) =>
  layoutWork(ALL.slice(0, count)).map((tile) => tile.size)

describe("work layout", () => {
  it("fills every row of three columns, alternating the featured side", () => {
    expect(sizesOf(5)).toEqual(["featured", "tile", "tile", "featured", "wide"])
  })

  it("gives a study left on its own the full width", () => {
    expect(sizesOf(3)).toEqual(["featured", "tile", "wide"])
    expect(sizesOf(1)).toEqual(["wide"])
  })

  it("pairs two studies in one row", () => {
    expect(sizesOf(2)).toEqual(["featured", "tile"])
  })

  it("keeps the studies in order", () => {
    expect(layoutWork(ALL).map((tile) => tile.study.slug)).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
    ])
  })
})

describe("work filter", () => {
  it("reads the filter from the address, showing everything otherwise", () => {
    expect(workFilterOf("products")).toBe("products")
    expect(workFilterOf("client")).toBe("client")
    expect(workFilterOf("anything")).toBe("all")
    expect(workFilterOf(undefined)).toBe("all")
  })

  it("keeps our own products or client work", () => {
    expect(filterWork(ALL, "products").map((s) => s.slug)).toEqual(["a", "b"])
    expect(filterWork(ALL, "client").map((s) => s.slug)).toEqual([
      "c",
      "d",
      "e",
    ])
    expect(filterWork(ALL, "all")).toEqual(ALL)
  })
})
