import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ServiceDemo } from "./service-demo"

const prefersReducedMotion = (reduce: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({
        matches: reduce && query.includes("reduce"),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  )

const playFor = (ms: number) => {
  for (let elapsed = 0; elapsed < ms; elapsed += 250)
    act(() => vi.advanceTimersByTime(250))
}

describe("service demos", () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  describe("security headers", () => {
    it("explains a header in plain English when you pick it", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="headers" />)

      fireEvent.click(screen.getByRole("button", { name: /X-Frame-Options/ }))

      expect(
        screen.getByText(/No other site can load this one in a frame/)
      ).toBeInTheDocument()
    })

    it("shows the headers this site really sends", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="headers" />)

      for (const header of [
        "Strict-Transport-Security",
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Permissions-Policy",
      ])
        expect(
          screen.getByRole("button", { name: new RegExp(`^${header}`) })
        ).toBeInTheDocument()
    })

    it("types the command and streams the response in", () => {
      vi.useFakeTimers()
      prefersReducedMotion(false)
      render(<ServiceDemo demo="headers" />)

      expect(
        screen.queryByRole("button", { name: /X-Frame-Options/ })
      ).not.toBeInTheDocument()
      playFor(8000)
      expect(
        screen.getByRole("button", { name: /X-Frame-Options/ })
      ).toBeInTheDocument()
    })
  })

  describe("duplicate webhooks", () => {
    it("credits the seller twice without idempotency", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="webhooks" />)

      const toggle = screen.getByRole("switch", { name: "Idempotency" })
      if (toggle.getAttribute("aria-checked") === "true")
        fireEvent.click(toggle)

      expect(screen.getAllByText("Seller credited $49.00")).toHaveLength(2)
      expect(screen.getByText("Seller balance $98.00")).toBeInTheDocument()
    })

    it("skips the repeat delivery with idempotency on", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="webhooks" />)

      const toggle = screen.getByRole("switch", { name: "Idempotency" })
      if (toggle.getAttribute("aria-checked") === "false")
        fireEvent.click(toggle)

      expect(screen.getAllByText("Seller credited $49.00")).toHaveLength(1)
      expect(screen.getByText(/Already processed/)).toBeInTheDocument()
      expect(screen.getByText("Seller balance $49.00")).toBeInTheDocument()
    })
  })

  describe("agent permission", () => {
    it("runs the command only after you allow it", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="permission" />)

      expect(screen.getByText("Allow this shell command?")).toBeInTheDocument()
      fireEvent.click(screen.getByRole("button", { name: "Allow" }))

      expect(screen.getByText("Tests passed")).toBeInTheDocument()
    })

    it("stops without running anything when you deny it", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="permission" />)

      fireEvent.click(screen.getByRole("button", { name: "Deny" }))

      expect(screen.getByText("Stopped. Nothing ran.")).toBeInTheDocument()
      expect(screen.queryByText("Tests passed")).not.toBeInTheDocument()
    })
  })

  describe("shipping a change", () => {
    it("runs every check before the change can merge", () => {
      vi.useFakeTimers()
      prefersReducedMotion(false)
      render(<ServiceDemo demo="ship" />)

      expect(screen.getByRole("button", { name: "Merge" })).toBeDisabled()
      playFor(8000)
      expect(screen.getAllByText("Passed")).toHaveLength(3)
      expect(screen.getByRole("button", { name: "Merge" })).toBeEnabled()
    })

    it("goes live when merged", () => {
      prefersReducedMotion(true)
      render(<ServiceDemo demo="ship" />)

      fireEvent.click(screen.getByRole("button", { name: "Merge" }))

      expect(screen.getByText("Live in production")).toBeInTheDocument()
    })

    it("can be replayed from the start", () => {
      vi.useFakeTimers()
      prefersReducedMotion(false)
      render(<ServiceDemo demo="ship" />)

      playFor(8000)
      fireEvent.click(screen.getByRole("button", { name: "Replay" }))

      expect(screen.getByRole("button", { name: "Merge" })).toBeDisabled()
    })
  })
})
