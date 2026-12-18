"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  MenuSheetHeader,
  MenuSheetTrigger,
  Sheet,
  SheetContent,
} from "@/components/ui/sheet"

import { AccountControl, AccountLink } from "./account-link"
import { Logo } from "./logo"
import { NavLink } from "./nav-link"

const headerLinkClass =
  "inline-flex min-h-10 items-center rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"

function MobileMenu() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <MenuSheetTrigger className="lg:hidden" />
      <SheetContent>
        <MenuSheetHeader description="Site navigation" />
        <nav
          aria-label="Mobile"
          className="flex flex-1 flex-col justify-center px-5"
        >
          {siteConfig.nav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              onNavigate={close}
              className="py-2 text-menu text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="grid gap-3 p-5 pb-8">
          <Button asChild size="lg">
            <Link href="/contact" onClick={close}>
              Start a project
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <AccountLink onNavigate={close} />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300",
        scrolled ? "bg-background/80" : "bg-background"
      )}
    >
      <div className="container-page grid h-14 grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {siteConfig.nav.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              className={headerLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center justify-end gap-1 lg:flex">
          <AccountControl className={headerLinkClass} />
          <Button asChild className="ml-2">
            <Link href="/contact">
              Start a project
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="flex justify-end lg:hidden">
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
