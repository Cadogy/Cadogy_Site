import { caseStudies } from "@/features/marketing/content"
import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const address = vi.hoisted(() => ({ query: "" }))

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(address.query),
}))

const { default: WorkPage } = await import("./page")

const renderWork = (query = "") => {
  address.query = query
  return render(<WorkPage />)
}

const studiesShown = () =>
  [
    ...screen.getByRole("list", { name: "Case studies" }).children,
  ] as HTMLElement[]

const storyOf = (name: string) =>
  within(
    studiesShown().find((story) => story.textContent?.includes(name)) ??
      document.body
  )

describe("Work page", () => {
  it("has a single h1", () => {
    renderWork()

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
  })

  it("shows every case study with its headline and a link to the story", () => {
    renderWork()

    expect(studiesShown()).toHaveLength(caseStudies.length)
    caseStudies.forEach((study) => {
      const story = storyOf(study.name)
      expect(
        story.getByRole("heading", { level: 2, name: study.story.headline })
      ).toBeInTheDocument()
      expect(
        story.getByRole("link", { name: `Read the ${study.name} case study` })
      ).toHaveAttribute("href", `/work/${study.slug}`)
    })
  })

  it("says whether each study is our own product or client work", () => {
    renderWork()

    expect(
      storyOf("PlayerBay").getByText("Our product · Marketplace")
    ).toBeInTheDocument()
    expect(
      storyOf("Sidecar for OpenCode").getByText("Our product · Developer tool")
    ).toBeInTheDocument()
    expect(
      storyOf("Disciples Insurance").getByText("Client work · Insurance broker")
    ).toBeInTheDocument()
  })

  it("leads the featured studies with their pull line", () => {
    renderWork()
    const pullLineOf = (name: string) =>
      caseStudies.find((study) => study.name === name)?.pullLine ?? ""

    expect(
      storyOf("PlayerBay").getByText(pullLineOf("PlayerBay"))
    ).toBeInTheDocument()
    expect(
      storyOf("Disciples Insurance").getByText(
        pullLineOf("Disciples Insurance")
      )
    ).toBeInTheDocument()
  })

  it("lets you show only our products or only client work", () => {
    renderWork()
    const filters = within(
      screen.getByRole("navigation", { name: "Filter case studies" })
    )

    expect(filters.getByRole("link", { name: "All" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(filters.getByRole("link", { name: "Our products" })).toHaveAttribute(
      "href",
      "/work?show=products"
    )
    expect(filters.getByRole("link", { name: "Client work" })).toHaveAttribute(
      "href",
      "/work?show=client"
    )
  })

  it("shows only client work when asked", () => {
    renderWork("show=client")

    expect(
      studiesShown().map((story) => story.querySelector("h2")?.textContent)
    ).toEqual(
      caseStudies
        .filter((study) => study.relationship === "Client work")
        .map((study) => study.story.headline)
    )
    expect(screen.getByRole("link", { name: "Client work" })).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  it("describes the page as our products and client work", () => {
    renderWork()

    expect(
      screen.getByText(/our own products and the sites we build/)
    ).toBeInTheDocument()
  })
})
