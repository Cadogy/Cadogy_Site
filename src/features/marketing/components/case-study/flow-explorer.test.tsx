import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { FlowExplorer } from "./flow-explorer"

const steps = [
  { title: "Checkout", body: "The buyer pays." },
  { title: "Held", body: "The money waits in the middle." },
  { title: "Payout", body: "The seller is paid." },
] as const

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

const renderFlow = () =>
  render(<FlowExplorer label="How an order works" steps={steps} />)

const selectedStep = () =>
  screen.getByRole("tab", { selected: true }).textContent ?? ""

describe("FlowExplorer", () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it("starts on the first step and shows what happens there", () => {
    prefersReducedMotion(true)
    renderFlow()

    expect(screen.getAllByRole("tab")).toHaveLength(steps.length)
    expect(selectedStep()).toContain("Checkout")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("The buyer pays.")
  })

  it("keeps every step's text in the page for readers and search", () => {
    prefersReducedMotion(true)
    const { container } = renderFlow()

    steps.forEach((step) => expect(container).toHaveTextContent(step.body))
  })

  it("jumps to a step when you choose it", () => {
    prefersReducedMotion(true)
    renderFlow()

    fireEvent.click(screen.getByRole("tab", { name: /Payout/ }))

    expect(selectedStep()).toContain("Payout")
    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      "The seller is paid."
    )
  })

  it("moves between steps with the arrow keys", () => {
    prefersReducedMotion(true)
    renderFlow()

    fireEvent.keyDown(screen.getByRole("tab", { selected: true }), {
      key: "ArrowRight",
    })
    expect(selectedStep()).toContain("Held")

    fireEvent.keyDown(screen.getByRole("tab", { selected: true }), {
      key: "ArrowLeft",
    })
    fireEvent.keyDown(screen.getByRole("tab", { selected: true }), {
      key: "ArrowLeft",
    })
    expect(selectedStep()).toContain("Payout")
  })

  it("plays through the steps on its own, and stops when paused", () => {
    vi.useFakeTimers()
    prefersReducedMotion(false)
    renderFlow()

    act(() => vi.advanceTimersByTime(5000))
    expect(selectedStep()).toContain("Held")

    fireEvent.click(screen.getByRole("button", { name: "Pause" }))
    act(() => vi.advanceTimersByTime(15000))
    expect(selectedStep()).toContain("Held")
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument()
  })

  it("stops playing once you choose a step yourself", () => {
    vi.useFakeTimers()
    prefersReducedMotion(false)
    renderFlow()

    fireEvent.click(screen.getByRole("tab", { name: /Checkout/ }))
    act(() => vi.advanceTimersByTime(15000))

    expect(selectedStep()).toContain("Checkout")
  })

  it("never moves on its own when the reader prefers reduced motion", () => {
    vi.useFakeTimers()
    prefersReducedMotion(true)
    renderFlow()

    act(() => vi.advanceTimersByTime(15000))

    expect(selectedStep()).toContain("Checkout")
    expect(
      screen.queryByRole("button", { name: "Pause" })
    ).not.toBeInTheDocument()
  })
})
