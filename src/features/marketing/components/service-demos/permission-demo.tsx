"use client"

import { useEffect, useState } from "react"
import { Check, ShieldQuestion, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"

import { DemoFrame } from "./demo-frame"
import { useTimeline } from "./use-timeline"

type Decision = "waiting" | "running" | "allowed" | "denied"

const COMMAND = "npm test -- session"

export function PermissionDemo() {
  const { shown, motion, replay } = useTimeline({ steps: 3, stepMs: 700 })
  const [decision, setDecision] = useState<Decision>("waiting")

  useEffect(() => {
    if (decision !== "running") return
    const timer = setTimeout(() => setDecision("allowed"), 900)
    return () => clearTimeout(timer)
  }, [decision])

  return (
    <DemoFrame
      label={
        <>
          <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
          Agent
        </>
      }
      onReplay={() => {
        setDecision("waiting")
        replay()
      }}
    >
      <div className="flex flex-1 flex-col gap-3">
        {shown > 0 ? (
          <p className="max-w-[80%] animate-in self-end rounded-panel rounded-br-chip bg-foreground px-4 py-2.5 text-background duration-300 fade-in motion-reduce:animate-none">
            Users get signed out at random. Find out why and fix it.
          </p>
        ) : null}
        {shown > 1 ? (
          <p className="flex animate-in items-center gap-2 self-start text-muted-foreground duration-300 fade-in motion-reduce:animate-none">
            <Check className="size-3.5 text-brand" aria-hidden="true" />
            Mapped where the session cookie is refreshed
          </p>
        ) : null}
        {shown > 2 ? (
          <div className="w-full max-w-sm animate-in self-start rounded-panel rounded-bl-chip border border-brand/40 bg-background p-4 duration-300 fade-in motion-reduce:animate-none">
            <p className="flex items-center gap-2 text-foreground">
              <ShieldQuestion
                className="size-4 text-brand"
                aria-hidden="true"
              />
              Allow this shell command?
            </p>
            <p className="mt-2 rounded-chip bg-foreground/8 px-2 py-1 font-mono text-xs text-brand">
              {COMMAND}
            </p>
            {decision === "waiting" ? (
              <div className="mt-4 flex gap-2">
                <Button
                  onClick={() => setDecision(motion ? "running" : "allowed")}
                >
                  Allow
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setDecision("denied")}
                >
                  Deny
                </Button>
              </div>
            ) : null}
            {decision === "running" ? (
              <p className="mt-4 text-muted-foreground">Running…</p>
            ) : null}
            {decision === "allowed" ? (
              <p className="mt-4 flex items-center gap-2 text-brand">
                <Check className="size-3.5" aria-hidden="true" />
                Tests passed
              </p>
            ) : null}
            {decision === "denied" ? (
              <p className="mt-4 text-muted-foreground">
                Stopped. Nothing ran.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </DemoFrame>
  )
}
