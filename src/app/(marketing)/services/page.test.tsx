import { processSteps, services, waterline } from "@/features/marketing/content"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

const { default: ServicesPage } = await import("./page")

describe("Services page", () => {
  it("has a single h1", () => {
    render(<ServicesPage />)

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })

  it("lets visitors explore every service, one at a time, with a working demo", () => {
    render(<ServicesPage />)

    const list = screen.getByRole("list", { name: "Services" })
    expect(within(list).getAllByRole("heading", { level: 2 })).toHaveLength(
      services.length
    )
    expect(
      within(within(list).getByRole("region")).getByRole("button", {
        name: "Merge",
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

  it("lists what sits under each thing customers see, all at once", () => {
    render(<ServicesPage />)
    const section = within(
      screen.getByRole("region", { name: /below the surface/ })
    )

    expect(section.queryByRole("tab")).not.toBeInTheDocument()
    waterline.surface.forEach((surface) => {
      const column = within(section.getByRole("group", { name: surface.label }))
      expect(
        column.getByText(`${surface.beneath.length} things underneath`)
      ).toBeInTheDocument()
      expect(
        within(column.getByRole("list"))
          .getAllByRole("listitem")
          .map((item) => item.textContent)
      ).toEqual(surface.beneath)
      expect(
        column.getByText("+ more, depending on your product")
      ).toBeInTheDocument()
    })
  })

  it("ends by adding it all up and inviting a conversation", () => {
    render(<ServicesPage />)
    const section = within(
      screen.getByRole("region", { name: /below the surface/ })
    )
    const distinct = new Set(
      waterline.surface.flatMap((surface) => surface.beneath)
    ).size

    expect(
      section.getByText(
        `${waterline.surface.length} things customers see. ${distinct} different things underneath them, and every product adds its own.`
      )
    ).toBeInTheDocument()
    expect(
      section.getByRole("link", { name: "Tell us what you're building" })
    ).toHaveAttribute("href", "/contact")
  })

  it("points out shared work: pointing at one item marks it in every column", () => {
    render(<ServicesPage />)
    const section = within(
      screen.getByRole("region", { name: /below the surface/ })
    )
    const sharing = waterline.surface.filter((surface) =>
      surface.beneath.some((item) => item === "Access control")
    ).length

    fireEvent.mouseEnter(
      section.getAllByText("Access control")[0] ?? document.body
    )

    expect(
      section
        .getAllByText("Access control")
        .filter((item) => item.closest("[data-shared]"))
    ).toHaveLength(sharing)
    expect(
      section
        .getAllByText("Bot protection")
        .filter((item) => item.closest("[data-shared]"))
    ).toHaveLength(0)
  })
})
