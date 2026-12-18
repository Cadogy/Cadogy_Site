import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

const { default: AboutPage } = await import("./page")

describe("About page", () => {
  it("has a single h1", () => {
    render(<AboutPage />)

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })

  it("shows both founders together, each named with their role", () => {
    render(<AboutPage />)
    const founders = screen.getByRole("figure", {
      name: /Charles Knapp\s*, Co-Founder & CTO.*Dylan Safra\s*, Co-Founder & CFO/,
    })

    expect(
      within(founders).getByRole("img", {
        name: "Charles Knapp and Dylan Safra, Cadogy's founders",
      })
    ).toBeInTheDocument()
  })

  it("has an in-page index that links to each section", () => {
    const { container } = render(<AboutPage />)
    const index = screen.getByRole("navigation", { name: "On this page" })

    for (const link of within(index).getAllByRole("link")) {
      const target = link.getAttribute("href")?.slice(1) ?? ""
      expect(container.querySelector(`#${target}`)).not.toBeNull()
    }
    expect(within(index).getAllByRole("link")).toHaveLength(4)
  })

  it("keeps the track record off the page for now", () => {
    render(<AboutPage />)

    expect(
      screen.queryByRole("region", { name: /The track record/ })
    ).not.toBeInTheDocument()
  })
})
