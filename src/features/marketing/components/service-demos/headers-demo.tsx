"use client"

import { useState } from "react"

import { securityHeaders } from "@/config/http-headers"
import { cn } from "@/lib/utils"

import { DemoFrame } from "./demo-frame"
import { useTimeline } from "./use-timeline"

const NOTES: Readonly<Record<string, string>> = {
  "Strict-Transport-Security":
    "Browsers only ever reach the site over HTTPS, for the next two years.",
  "X-Frame-Options":
    "No other site can load this one in a frame to trick people into clicking.",
  "X-Content-Type-Options":
    "Browsers never guess a file's type, so an upload can't run as a script.",
  "Referrer-Policy":
    "Other sites see where a visitor came from, never the full address they were on.",
  "Permissions-Policy":
    "Camera, microphone, location, payments and USB are off for the page and anything embedded in it.",
  "Content-Security-Policy":
    "Nobody can frame the page, forms only post here or to Stripe checkout, and plugins can't run.",
}

const HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  ...securityHeaders.filter((header) => header.key in NOTES),
]

const COMMAND = "curl -I https://www.cadogy.com"

export function HeadersDemo() {
  const steps = HEADERS.length + 2
  const { shown, done, replay } = useTimeline({ steps, stepMs: 320 })
  const [picked, setPicked] = useState<string | null>(null)
  const note = picked ? NOTES[picked] : undefined

  return (
    <DemoFrame
      label="Terminal"
      terminal
      onReplay={() => {
        setPicked(null)
        replay()
      }}
    >
      <p>
        <span className="text-brand">$</span>{" "}
        {shown > 0 ? (
          COMMAND
        ) : (
          <span className="inline-block h-4 w-px translate-y-0.5 animate-pulse bg-foreground" />
        )}
      </p>
      {shown > 1 ? <p className="mt-2 text-brand">HTTP/2 200</p> : null}
      <ul className="mt-1 grid min-w-0">
        {HEADERS.slice(0, Math.max(shown - 2, 0)).map((header) => (
          <li key={header.key} className="min-w-0">
            <button
              type="button"
              onClick={() =>
                setPicked((current) =>
                  current === header.key ? null : header.key
                )
              }
              aria-expanded={picked === header.key}
              className={cn(
                "-mx-1.5 flex w-full min-w-0 animate-in gap-2 rounded-chip px-1.5 py-0.5 text-left transition-colors duration-300 fade-in motion-reduce:animate-none",
                picked === header.key ? "bg-brand/15" : "hover:bg-foreground/5"
              )}
            >
              <span className="shrink-0 text-brand">{header.key}:</span>
              <span className="truncate text-muted-foreground">
                {header.value}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-auto border-t pt-3 font-sans text-sm">
        {note ? (
          <p className="text-foreground">{note}</p>
        ) : (
          <p className="text-muted-foreground">
            {done ? "Pick a header to see what it does." : " "}
          </p>
        )}
      </div>
    </DemoFrame>
  )
}
