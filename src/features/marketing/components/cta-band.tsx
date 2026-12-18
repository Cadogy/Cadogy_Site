import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { siteConfig } from "@/config/site"
import { Button } from "@/components/ui/button"
import { SignalGrid } from "@/components/media/signal-grid"

import { contactCta } from "../content"
import { HeadingTick } from "./heading-tick"

const BEHIND_ACTIONS = [0.85, 1] as const

export function CtaBand() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative isolate overflow-clip border-t bg-background section-tight"
    >
      <SignalGrid
        origin={BEHIND_ACTIONS}
        peak={0.3}
        base={0.012}
        className="-z-10 [mask-image:linear-gradient(to_bottom,transparent,black_60%)] md:[mask-image:radial-gradient(ellipse_45%_120%_at_82%_100%,black_20%,transparent)]"
      />
      <div className="container-page flex flex-col justify-between gap-8 md:flex-row md:items-center">
        <h2 id="cta-title" className="relative max-w-2xl text-h2">
          <HeadingTick />
          {contactCta.title}{" "}
          <span className="text-muted-foreground">{contactCta.body}</span>
        </h2>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href={contactCta.cta.href}>
              {contactCta.cta.label}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="secondary" className="bg-background">
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </Button>
        </div>
      </div>
    </section>
  )
}
