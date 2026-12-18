"use client"

import { useState } from "react"
import { Check, GitBranch, LoaderCircle, Rocket } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

import { DemoFrame } from "./demo-frame"
import { useTimeline } from "./use-timeline"

const CHECKS = ["Typecheck", "Unit tests", "Preview deploy"] as const

function Node({
  state,
  label,
  detail,
}: {
  state: "waiting" | "running" | "passed" | "live"
  label: string
  detail: string
}) {
  return (
    <li className="relative flex flex-1 flex-col items-center text-center">
      <span
        className={cn(
          "relative grid size-11 place-items-center rounded-full border-2 bg-card transition-colors duration-500",
          state === "waiting" && "border-border text-muted-foreground",
          state === "running" && "border-brand/50 text-brand",
          (state === "passed" || state === "live") &&
            "border-brand bg-brand text-background"
        )}
      >
        {state === "live" ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-brand opacity-50 motion-safe:animate-ping"
          />
        ) : null}
        {state === "running" ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : label === "Production" ? (
          <Rocket className="relative size-4" aria-hidden="true" />
        ) : (
          <Check className="size-4" aria-hidden="true" />
        )}
      </span>
      <span className="mt-3 text-sm text-foreground">{label}</span>
      <span
        className={cn(
          "mt-0.5 text-xs",
          state === "passed" || state === "live"
            ? "text-brand"
            : "text-muted-foreground"
        )}
      >
        {detail}
      </span>
    </li>
  )
}

export function ShipDemo() {
  const { shown, done, replay } = useTimeline({
    steps: CHECKS.length,
    stepMs: 900,
  })
  const [merged, setMerged] = useState(false)
  const filled = (merged ? CHECKS.length : shown) / CHECKS.length

  return (
    <DemoFrame
      label={
        <>
          <GitBranch className="size-3.5" aria-hidden="true" />
          <span className="truncate font-mono">fix/random-sign-outs</span>
        </>
      }
      onReplay={() => {
        setMerged(false)
        replay()
      }}
    >
      <p className="text-h3">Fix random sign-outs</p>
      <p className="mt-1 text-muted-foreground">
        3 files changed, reviewed by a senior engineer
      </p>

      <div className="relative mt-10">
        <span
          aria-hidden="true"
          className="absolute top-5.5 right-[12.5%] left-[12.5%] h-0.5 bg-border"
        />
        <span
          aria-hidden="true"
          className="absolute top-5.5 left-[12.5%] h-0.5 w-3/4 origin-left bg-brand transition-transform duration-700 ease-soft motion-reduce:transition-none"
          style={{ transform: `scaleX(${filled})` }}
        />
        <ol className="relative flex">
          {CHECKS.map((check, index) => (
            <Node
              key={check}
              label={check}
              state={
                index < shown
                  ? "passed"
                  : index === shown
                    ? "running"
                    : "waiting"
              }
              detail={
                index < shown
                  ? "Passed"
                  : index === shown
                    ? "Running"
                    : "Waiting"
              }
            />
          ))}
          <Node
            label="Production"
            state={merged ? "live" : "waiting"}
            detail={merged ? "Live" : "After merge"}
          />
        </ol>
      </div>

      <div className="mt-auto flex items-center justify-between gap-4 pt-8">
        <p className={merged ? "text-brand" : "text-muted-foreground"}>
          {merged
            ? "Live in production"
            : done
              ? "Every check passed."
              : "Checks running…"}
        </p>
        <Button disabled={!done || merged} onClick={() => setMerged(true)}>
          Merge
        </Button>
      </div>
    </DemoFrame>
  )
}
