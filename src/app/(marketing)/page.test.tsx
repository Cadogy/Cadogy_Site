import { caseStudies, services } from "@/features/marketing/content"
import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const latestPosts = vi.hoisted(() => ({ value: [] as unknown[] }))
const liveSignals = vi.hoisted(() => ({
  value: [] as { name: string; href: string; detail: string }[],
}))

vi.mock("@/features/marketing/server/live-checks", () => ({
  getLiveSignals: async () => liveSignals.value,
}))

vi.mock("@/lib/wordpress-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/wordpress-api")>()),
  getLatestPosts: async () => latestPosts.value,
}))

const { default: HomePage } = await import("./page")

const post = (id: number, title: string) => ({
  id,
  slug: `post-${id}`,
  date_gmt: "2026-01-29T03:00:00",
  title: { rendered: title },
  excerpt: { rendered: "<p>Excerpt</p>" },
  _embedded: {},
})

describe("home page", () => {
  it("leads with a single h1 value proposition and two clear calls to action", async () => {
    render(await HomePage())

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "We can build anything. And we stand behind it."
    )
    expect(
      screen.getAllByRole("link", { name: "Start a project" })[0]
    ).toHaveAttribute("href", "/contact")
    expect(screen.getByRole("link", { name: "See our work" })).toHaveAttribute(
      "href",
      "/work"
    )
  })

  it("shows a product we built and run beside the headline", async () => {
    render(await HomePage())

    expect(
      screen.getByRole("img", { name: /^PlayerBay's storefront/ })
    ).toBeInTheDocument()
  })

  it("shows the studio's track record under the hero, linked to the work", async () => {
    render(await HomePage())
    const strip = screen.getByRole("region", { name: "Track record" })

    expect(
      within(strip).getByRole("link", { name: /15\+\s*years of experience/ })
    ).toHaveAttribute("href", "/work")
    expect(
      within(strip).getByRole("link", { name: /100\+\s*projects shipped/ })
    ).toHaveAttribute("href", "/work")
  })

  it("loops the strip on phones without repeating it to screen readers or the keyboard", async () => {
    render(await HomePage())
    const strip = screen.getByRole("region", { name: /^Track record$/ })

    expect(
      within(strip).getAllByRole("link", { name: /projects shipped/ })
    ).toHaveLength(1)
    const copy = strip.querySelector('[aria-hidden="true"] a')
    expect(copy).not.toBeNull()
    expect(copy).toHaveAttribute("tabindex", "-1")
  })

  it("states how we work, and shows every change passes through accountable people", async () => {
    render(await HomePage())
    const approach = screen.getByRole("region", { name: "Our approach" })

    expect(approach).toHaveTextContent(
      "Senior engineers, start to finish. The people you talk to are the people building your product. Decisions are fast. Nothing gets lost in handoffs. Every change is designed, reviewed and tested by someone accountable for it."
    )
    expect(
      within(approach)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
    ).toEqual(["Designed", "Reviewed", "Tested", "Shipped"])
    expect(
      within(approach).getByRole("img", { name: "Charles Knapp" })
    ).toBeInTheDocument()
  })

  it("shows our latest writing when the blog has posts", async () => {
    latestPosts.value = [
      post(1, "Modular monoliths &amp; AI"),
      post(2, "Cloudflare basics"),
    ]
    render(await HomePage())
    const writing = screen.getByRole("region", { name: /Latest writing/ })

    expect(
      within(writing).getByRole("link", { name: "Modular monoliths & AI" })
    ).toHaveAttribute("href", "/articles/post-1")
    expect(
      within(
        within(writing).getByRole("list", { name: "Latest articles" })
      ).getAllByRole("listitem")
    ).toHaveLength(2)
    expect(
      within(writing).getByRole("button", { name: "Next article" })
    ).toBeInTheDocument()
  })

  it("puts the writing after the questions, just before the closing call to action", async () => {
    latestPosts.value = [post(1, "Modular monoliths &amp; AI")]
    render(await HomePage())
    const faq = screen.getByRole("region", { name: /Questions/ })
    const writing = screen.getByRole("region", { name: /Latest writing/ })

    expect(
      faq.compareDocumentPosition(writing) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it("offers a direct line to the founders beside the questions", async () => {
    render(await HomePage())
    const faq = screen.getByRole("region", { name: /Questions/ })

    expect(
      within(faq).getByRole("img", { name: "Charles Knapp" })
    ).toBeInTheDocument()
    expect(
      within(faq).getByRole("img", { name: "Dylan Safra" })
    ).toBeInTheDocument()
    expect(
      within(faq).getByRole("link", { name: "hello@cadogy.com" })
    ).toHaveAttribute("href", "mailto:hello@cadogy.com")
  })

  it("shows which of our products are in production, each linking to its story", async () => {
    liveSignals.value = [
      { name: "PlayerBay", href: "/work/playerbay", detail: "Live" },
      {
        name: "Sidecar for OpenCode",
        href: "/work/opencode-sidecar",
        detail: "v0.2.2, Dec 4",
      },
    ]
    render(await HomePage())
    const live = within(screen.getByRole("list", { name: "In production" }))

    expect(live.getByRole("link", { name: /PlayerBay.*Live/ })).toHaveAttribute(
      "href",
      "/work/playerbay"
    )
    expect(
      live.getByRole("link", { name: /Sidecar for OpenCode.*v0\.2\.2, Dec 4/ })
    ).toHaveAttribute("href", "/work/opencode-sidecar")
  })

  it("leaves the production strip out when no check came back", async () => {
    liveSignals.value = []
    render(await HomePage())

    expect(
      screen.queryByRole("list", { name: "In production" })
    ).not.toBeInTheDocument()
  })

  it("leaves the writing section out when the blog is unavailable", async () => {
    latestPosts.value = []
    render(await HomePage())

    expect(
      screen.queryByRole("region", { name: /Latest writing/ })
    ).not.toBeInTheDocument()
  })

  it("points to what's new and states facts from the site config in the hero", async () => {
    const { container } = render(await HomePage())

    expect(
      screen.getByRole("link", { name: /New.*Sidecar for OpenCode/ })
    ).toHaveAttribute("href", "/work/opencode-sidecar")
    expect(container.textContent).toContain("Founded 2020")
    expect(container.textContent).not.toContain("Run by its founders")
  })

  it("shows each process step with real work and links to the full process", async () => {
    render(await HomePage())
    const process = screen.getByRole("region", {
      name: /A disciplined process/,
    })

    expect(
      within(process).getByRole("img", { name: /business rules for invoicing/ })
    ).toBeInTheDocument()
    expect(
      within(process).getByRole("img", { name: /227 tests passing/ })
    ).toBeInTheDocument()
    expect(
      within(process).getByRole("img", { name: /changelog of Sidecar/ })
    ).toBeInTheDocument()
    expect(
      within(process).getByRole("link", { name: "More on how we work" })
    ).toHaveAttribute("href", "/services#process")
  })

  it("shows every service in a bento grid, each with a capture of real work", async () => {
    render(await HomePage())
    const grid = within(
      screen.getByRole("list", { name: "Services" })
    ).getAllByRole("listitem")

    expect(grid).toHaveLength(services.length)
    services.forEach((service, index) => {
      const cell = within(grid[index] ?? document.body)
      expect(cell.getByRole("link", { name: service.title })).toHaveAttribute(
        "href",
        `/services#${service.slug}`
      )
      expect(cell.getByText(service.summary)).toBeVisible()
      expect(
        cell.getByRole("img", { name: service.capture.alt })
      ).toBeInTheDocument()
    })
  })

  it("gives every case study a card with what it promises its users", async () => {
    render(await HomePage())
    const work = screen.getByRole("region", { name: /Proof, not promises/ })

    for (const study of caseStudies) {
      expect(
        within(work).getByRole("link", {
          name: new RegExp(`Read the ${study.name} case study`, "i"),
        })
      ).toHaveAttribute("href", `/work/${study.slug}`)
      expect(within(work).getByText(study.promises[0] ?? "")).toBeVisible()
    }
  })

  it("makes no unverifiable headcount or tenure claims", async () => {
    const { container } = render(await HomePage())
    expect(container.textContent).not.toMatch(
      /200 developers|15\+ years|500\+ projects/i
    )
  })

  it("sells outcomes, not tooling: never pitches our own use of AI", async () => {
    const { container } = render(await HomePage())
    expect(container.textContent).not.toMatch(
      /AI[- ]accelerated|accelerated by AI|AI at every|AI-native|AI-powered delivery|\bwe use AI\b/i
    )
  })
})
