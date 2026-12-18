import Link from "next/link"

import type { LiveSignal } from "../live-signals"

export function LiveStrip({ signals }: { signals: readonly LiveSignal[] }) {
  if (signals.length === 0) return null
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-8">
      <p className="text-sm text-muted-foreground">In production</p>
      <ul aria-label="In production" className="flex flex-wrap gap-x-6 gap-y-1">
        {signals.map((signal) => (
          <li key={signal.name}>
            <Link
              href={signal.href}
              className="group inline-flex min-h-11 items-center gap-2.5 text-sm"
            >
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-brand opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              <span className="text-foreground transition-colors group-hover:text-brand">
                {signal.name}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {signal.detail}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
