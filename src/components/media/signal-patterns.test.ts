import { describe, expect, it } from "vitest"

import {
  gridLayout,
  pointerGlow,
  streakGlow,
  sweepGlow,
} from "./signal-patterns"

const COLUMNS = 60
const ROWS = 24

const brightestColumn = (glowAt: (col: number) => number) =>
  Array.from({ length: COLUMNS }, (_, col) => col).reduce((best, col) =>
    glowAt(col) > glowAt(best) ? col : best
  )

const litRow = (t: number) =>
  Array.from({ length: ROWS }, (_, row) => row).find((row) =>
    Array.from({ length: COLUMNS }, (_, col) => col).some(
      (col) => streakGlow({ col, row, t, columns: COLUMNS }) > 0.5
    )
  )

describe("streakGlow", () => {
  it("lights only some rows, like scattered activity", () => {
    const lit = Array.from({ length: ROWS }, (_, row) => row).filter((row) =>
      Array.from({ length: COLUMNS }, (_, col) => col).some(
        (col) => streakGlow({ col, row, t: 3, columns: COLUMNS }) > 0
      )
    )

    expect(lit.length).toBeGreaterThan(0)
    expect(lit.length).toBeLessThan(ROWS)
  })

  it("moves each streak along its row as time passes", () => {
    const row = litRow(3) ?? 0
    const headAt = (t: number) =>
      brightestColumn((col) => streakGlow({ col, row, t, columns: COLUMNS }))

    expect(headAt(3.5)).toBeGreaterThan(headAt(3))
  })

  it("stays between dark and fully lit", () => {
    for (const t of [0, 1.7, 9.3]) {
      for (let col = 0; col < COLUMNS; col += 7) {
        const glow = streakGlow({ col, row: 5, t, columns: COLUMNS })
        expect(glow).toBeGreaterThanOrEqual(0)
        expect(glow).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe("sweepGlow", () => {
  it("sweeps a band across from left to right", () => {
    const bandAt = (t: number) =>
      brightestColumn((col) => sweepGlow({ col, t, columns: COLUMNS }))

    expect(bandAt(2)).toBeGreaterThan(bandAt(1))
  })

  it("leaves cells far from the band dark", () => {
    const band = brightestColumn((col) =>
      sweepGlow({ col, t: 1, columns: COLUMNS })
    )
    const far = (band + COLUMNS / 2) % COLUMNS

    expect(sweepGlow({ col: band, t: 1, columns: COLUMNS })).toBeGreaterThan(
      0.5
    )
    expect(sweepGlow({ col: far, t: 1, columns: COLUMNS })).toBe(0)
  })
})

describe("pointerGlow", () => {
  it("brightens cells near the pointer and fades with distance", () => {
    const pointer = { x: 100, y: 100 }

    const under = pointerGlow({ x: 100, y: 100, pointer, radius: 120 })
    const near = pointerGlow({ x: 160, y: 100, pointer, radius: 120 })
    const outside = pointerGlow({ x: 400, y: 100, pointer, radius: 120 })

    expect(under).toBe(1)
    expect(near).toBeGreaterThan(0)
    expect(near).toBeLessThan(under)
    expect(outside).toBe(0)
  })

  it("does nothing when there is no pointer", () => {
    expect(pointerGlow({ x: 0, y: 0, pointer: null, radius: 120 })).toBe(0)
  })
})

describe("gridLayout", () => {
  it("draws only whole cells, never a sliver at an edge", () => {
    const layout = gridLayout({
      width: 1000,
      height: 310,
      cell: 22,
      origin: [1, 1],
    })

    expect(layout.columns).toBe(45)
    expect(layout.rows).toBe(14)
    expect(layout.offsetX + layout.columns * 22).toBeLessThanOrEqual(1000)
    expect(layout.offsetY + layout.rows * 22).toBeLessThanOrEqual(310)
    expect(layout.offsetX).toBeGreaterThanOrEqual(0)
    expect(layout.offsetY).toBeGreaterThanOrEqual(0)
  })

  it("sits flush against the corner it grows from", () => {
    const bottomRight = gridLayout({
      width: 1000,
      height: 310,
      cell: 22,
      origin: [1, 1],
    })
    expect(bottomRight.offsetX + bottomRight.columns * 22).toBe(1000)
    expect(bottomRight.offsetY + bottomRight.rows * 22).toBe(310)

    const topLeft = gridLayout({
      width: 1000,
      height: 310,
      cell: 22,
      origin: [0, 0],
    })
    expect(topLeft.offsetX).toBe(0)
    expect(topLeft.offsetY).toBe(0)
  })
})
