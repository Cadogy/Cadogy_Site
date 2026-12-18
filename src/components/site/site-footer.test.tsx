import { services } from "@/features/marketing/content"
import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { SiteFooter } from "./site-footer"

vi.mock("next/cache", () => ({ cacheLife: () => undefined }))

const column = (name: string) =>
  within(screen.getByRole("navigation", { name }))

describe("SiteFooter", () => {
  it("links to every service", async () => {
    render(await SiteFooter())

    services.forEach((service) =>
      expect(
        column("Services").getByRole("link", { name: service.title })
      ).toHaveAttribute("href", `/services#${service.slug}`)
    )
  })

  it("leaves the case studies to the Work page instead of listing them", async () => {
    render(await SiteFooter())

    expect(
      screen.queryByRole("navigation", { name: "Work" })
    ).not.toBeInTheDocument()
    expect(
      column("Studio").getByRole("link", { name: "Work" })
    ).toHaveAttribute("href", "/work")
  })

  it("keeps the legal pages and client sign-in a click away", async () => {
    render(await SiteFooter())

    expect(
      column("Legal").getByRole("link", { name: "Privacy policy" })
    ).toBeInTheDocument()
    expect(
      column("Clients").getByRole("link", { name: "Sign in" })
    ).toHaveAttribute("href", "/login")
  })

  it("shows this year in the copyright line", async () => {
    render(await SiteFooter())

    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()} Cadogy`))
    ).toBeInTheDocument()
  })
})
