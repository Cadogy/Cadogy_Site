"use client"

import { useState } from "react"
import { ArrowDownLeft, CircleSlash, Zap } from "lucide-react"

import { cn } from "@/lib/utils"

import { DemoFrame } from "./demo-frame"
import { useTimeline } from "./use-timeline"

const EVENT_ID = "evt_3QpK9x"

function Delivery({
  again,
  outcome,
}: {
  again: boolean
  outcome: "credited" | "skipped" | null
}) {
  return (
    <li className="animate-in rounded-panel border bg-background p-3 duration-300 fade-in motion-reduce:animate-none">
      <p className="flex items-center gap-2">
        <Zap className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
        <span className="font-mono text-xs">payment_intent.succeeded</span>
        {again ? (
          <span className="ml-auto rounded-chip bg-foreground/8 px-1.5 text-xs whitespace-nowrap text-muted-foreground">
            Sent again
          </span>
        ) : null}
      </p>
      {outcome === "credited" ? (
        <p className="mt-2 flex items-center gap-2 text-foreground">
          <ArrowDownLeft className="size-3.5 text-brand" aria-hidden="true" />
          Seller credited $49.00
        </p>
      ) : null}
      {outcome === "skipped" ? (
        <p className="mt-2 flex items-center gap-2 text-brand">
          <CircleSlash className="size-3.5" aria-hidden="true" />
          Already processed {EVENT_ID}, skipped
        </p>
      ) : null}
    </li>
  )
}

export function WebhookDemo() {
  const [idempotent, setIdempotent] = useState(false)
  const { shown, replay } = useTimeline({ steps: 5, stepMs: 650 })
  const balance = idempotent ? "$49.00" : "$98.00"
  const settled = shown >= 5

  return (
    <DemoFrame label="Stripe → your server" onReplay={replay}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">
          Stripe can send the same event twice.
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={idempotent}
          aria-label="Idempotency"
          onClick={() => {
            setIdempotent((current) => !current)
            replay()
          }}
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5"
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative block h-5 w-9 shrink-0 rounded-full transition-colors",
              idempotent ? "bg-brand" : "bg-muted-foreground/40"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0 size-4 rounded-full bg-foreground transition-transform duration-300 ease-soft",
                idempotent ? "translate-x-4.5" : "translate-x-0.5"
              )}
            />
          </span>
          Idempotency
        </button>
      </div>

      <div className="mt-4 grid flex-1 gap-5 sm:grid-cols-5">
        <ul className="grid content-start gap-2 sm:col-span-3">
          {shown > 0 ? (
            <Delivery again={false} outcome={shown > 1 ? "credited" : null} />
          ) : null}
          {shown > 2 ? (
            <Delivery
              again
              outcome={shown > 3 ? (idempotent ? "skipped" : "credited") : null}
            />
          ) : null}
        </ul>
        <div className="flex flex-col justify-center rounded-panel bg-background p-5 sm:col-span-2">
          <p className="text-muted-foreground">
            {settled ? (
              <>
                <span aria-hidden="true">Seller balance</span>
                <span className="sr-only">{`Seller balance ${balance}`}</span>
              </>
            ) : (
              "Seller balance"
            )}
          </p>
          <p
            aria-hidden="true"
            className={cn(
              "mt-2 text-display tabular-nums transition-colors duration-500",
              settled && !idempotent
                ? "text-muted-foreground"
                : "text-foreground"
            )}
          >
            {settled ? balance : "$0.00"}
          </p>
          {settled ? (
            <p
              className={cn(
                "mt-2 text-sm",
                idempotent ? "text-brand" : "text-muted-foreground"
              )}
            >
              {idempotent ? "Correct" : "Paid twice for one sale"}
            </p>
          ) : null}
        </div>
      </div>
    </DemoFrame>
  )
}
