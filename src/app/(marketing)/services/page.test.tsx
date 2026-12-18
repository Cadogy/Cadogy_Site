import { processSteps, services } from "@/features/marketing/content"
import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

const { default: ServicesPage } = await import("./page")

describe("Services page", () => {
  it("has a single h1", () => {
    render(<ServicesPage />)

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })

  it("lets visitors explore every service, one at a time, with a real capture", () => {
    render(<ServicesPage />)

    const list = screen.getByRole("list", { name: "Services" })
    expect(within(list).getAllByRole("button")).toHaveLength(services.length)
    expect(
      within(within(list).getByRole("region")).getByRole("img", {
        name: services[0]?.capture.alt,
      })
    ).toBeInTheDocument()
  })

  it("spells out what you get at each step of the process", () => {
    render(<ServicesPage />)
    const steps = within(
      screen.getByRole("list", { name: "Our process" })
    ).getAllByRole("listitem", { name: /./ })

    expect(steps).toHaveLength(processSteps.length)
    processSteps.forEach((step, index) => {
      const item = within(steps[index] ?? document.body)
      step.deliverables.forEach((deliverable) =>
        expect(item.getByText(deliverable)).toBeInTheDocument()
      )
      expect(item.queryByRole("img")).not.toBeInTheDocument()
    })
  })

  it("compares the ways to work side by side, noting that most projects are fixed-scope", () => {
    render(<ServicesPage />)
    const table = screen.getByRole("table", { name: "Ways to work with us" })

    expect(
      within(table).getByRole("columnheader", { name: /Fixed-scope projects/ })
    ).toHaveTextContent("Most projects")
    expect(
      within(table).getByRole("row", { name: /How it's priced/ })
    ).toHaveTextContent("Billed monthly")
  })

  it("leaves the case studies to the Work page", () => {
    render(<ServicesPage />)

    expect(
      screen.queryByRole("region", { name: /Proof, not promises/ })
    ).not.toBeInTheDocument()
  })

  it("lets visitors start from whichever way to work suits them", () => {
    render(<ServicesPage />)
    const table = screen.getByRole("table", { name: "Ways to work with us" })

    for (const label of [
      "Start a project",
      "Plan a partnership",
      "Ask for advice",
    ]) {
      expect(within(table).getByRole("link", { name: label })).toHaveAttribute(
        "href",
        "/contact"
      )
    }
  })
})
