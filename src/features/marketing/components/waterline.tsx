"use client"

import { useId, useState } from "react"
import { ArrowUp, Check, Lock } from "lucide-react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/components/ui/text-link"

import { waterline } from "../content"
import { SectionHeading } from "./section-heading"

type Mock = (typeof waterline.surface)[number]["mock"]

function SurfaceUi({ mock }: { mock: Mock }) {
  if (mock === "checkout")
    return (
      <span className="inline-flex h-10 items-center gap-2 rounded-control bg-foreground px-4 text-sm text-background transition-transform duration-300 ease-soft group-hover:scale-95 motion-reduce:transition-none">
        <span className="relative size-4">
          <Lock
            className="absolute inset-0 size-4 transition-opacity duration-300 group-hover:opacity-0"
            aria-hidden="true"
          />
          <Check
            className="absolute inset-0 size-4 text-brand opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            aria-hidden="true"
          />
        </span>
        Pay now
      </span>
    )
  if (mock === "sign-in")
    return (
      <span className="flex w-44 flex-col gap-2">
        <span className="flex items-center rounded-field border bg-background px-3 py-1.5 text-xs text-muted-foreground">
          you@company.com
          <span className="ml-0.5 h-3 w-px bg-foreground opacity-0 group-hover:animate-pulse group-hover:opacity-100" />
        </span>
        <span className="rounded-control bg-foreground py-1.5 text-center text-xs text-background transition-colors duration-300 group-hover:bg-brand">
          Continue
        </span>
      </span>
    )
  if (mock === "dashboard")
    return (
      <span className="flex h-14 w-40 items-end gap-1.5">
        {[40, 65, 50, 85, 70, 95].map((height, bar) => (
          <span
            key={height}
            className="flex-1 origin-bottom scale-y-50 rounded-chip bg-brand/70 transition-transform duration-500 ease-soft group-hover:scale-y-100 motion-reduce:scale-y-100 [@media(hover:none)]:scale-y-100 motion-reduce:transition-none"
            style={{ height: `${height}%`, transitionDelay: `${bar * 60}ms` }}
          />
        ))}
      </span>
    )
  return (
    <span className="flex w-48 items-center justify-between gap-2 rounded-field border bg-background py-1 pr-1 pl-3 text-xs text-muted-foreground">
      <span className="flex items-center">
        Ask anything…
        <span className="ml-0.5 h-3 w-px bg-foreground opacity-0 group-hover:animate-pulse group-hover:opacity-100" />
      </span>
      <span className="grid size-6 place-items-center rounded-full bg-foreground text-background transition-colors duration-300 group-hover:bg-brand">
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </span>
    </span>
  )
}

const DISTINCT = new Set(
  waterline.surface.flatMap((surface) => surface.beneath)
).size

export function Waterline() {
  const id = useId()
  const [pointedAt, setPointedAt] = useState<string | null>(null)
  return (
    <section aria-labelledby="waterline-title" className="border-t section">
      <div className="container-page">
        <SectionHeading
          id="waterline-title"
          title="Most of the work is below the surface."
          accent="We build all of it."
          lead="What your customers see is the small part. Here's what sits under four of the most common pieces."
        />
        <div
          className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4"
          onMouseLeave={() => setPointedAt(null)}
        >
          {waterline.surface.map((surface, index) => (
            <div
              key={surface.label}
              role="group"
              aria-labelledby={`${id}-${index}`}
              className="group flex flex-col"
            >
              <div
                aria-hidden="true"
                className="flex h-36 items-center justify-center rounded-media border bg-card transition-colors duration-300 group-hover:border-brand/40"
              >
                <SurfaceUi mock={surface.mock} />
              </div>
              <h3 id={`${id}-${index}`} className="mt-6 text-h3">
                {surface.label}
              </h3>
              <p className="mt-1 font-mono text-xs text-brand">
                {`${surface.beneath.length} things underneath`}
              </p>
              <ul className="mt-5 rule-list">
                {surface.beneath.map((item, row) => (
                  <li
                    key={item}
                    data-shared={pointedAt === item || undefined}
                    onMouseEnter={() => setPointedAt(item)}
                    className={cn(
                      "flex items-start gap-3 py-2.5 transition-[color,opacity] duration-300 motion-reduce:transition-none",
                      pointedAt && pointedAt !== item && "opacity-40",
                      pointedAt === item && "text-brand"
                    )}
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors duration-300 group-hover:text-brand motion-reduce:transition-none"
                      style={{ transitionDelay: `${row * 50}ms` }}
                      aria-hidden="true"
                    />
                    <span className="text-sm text-pretty">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto border-t py-2.5 text-sm text-muted-foreground">
                + more, depending on your product
              </p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t pt-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-lead text-pretty">
            {`${waterline.surface.length} things customers see. ${DISTINCT} different things underneath them, and every product adds its own.`}
          </p>
          <TextLink href="/contact">Tell us what you&apos;re building</TextLink>
        </div>
      </div>
    </section>
  )
}
