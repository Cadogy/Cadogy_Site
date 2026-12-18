"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

const STEP_MS = 4500

type Step = { readonly title: string; readonly body: string }

const number = (index: number) => String(index + 1).padStart(2, "0")

const KEY_MOVES: Readonly<
  Record<string, (index: number, count: number) => number>
> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
}

function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false)
  useEffect(() => {
    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true
    setAllowed(!reduce)
  }, [])
  return allowed
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? false)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, inView }
}

export function FlowExplorer({
  label,
  steps,
}: {
  label: string
  steps: readonly Step[]
}) {
  const id = useId()
  const motionAllowed = useMotionAllowed()
  const { ref, inView } = useInView<HTMLDivElement>()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const playing = motionAllowed && !paused && inView

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % steps.length),
      STEP_MS
    )
    return () => clearTimeout(timer)
  }, [playing, index, steps.length])

  const choose = (next: number) => {
    setPaused(true)
    setIndex(next)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const move = KEY_MOVES[event.key]
    if (!move) return
    event.preventDefault()
    const next = move(index, steps.length)
    choose(next)
    tabs.current[next]?.focus()
  }

  const progress = steps.length > 1 ? index / (steps.length - 1) : 1

  return (
    <div ref={ref} className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="rule-list lg:col-span-4"
      >
        {steps.map((step, stepIndex) => {
          const selected = stepIndex === index
          return (
            <button
              key={step.title}
              ref={(element) => {
                tabs.current[stepIndex] = element
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${stepIndex}`}
              aria-selected={selected}
              aria-controls={`${id}-panel-${stepIndex}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(stepIndex)}
              className={cn(
                "relative flex min-h-12 w-full items-center gap-4 py-3 text-left transition-colors",
                selected
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="font-mono text-xs tabular-nums">
                {number(stepIndex)}
              </span>
              <span className="font-medium">{step.title}</span>
              {selected && playing ? (
                <span
                  key={index}
                  aria-hidden="true"
                  className="absolute inset-x-0 -top-px h-px origin-left bg-brand"
                  style={{ animation: `fill-x ${STEP_MS}ms linear both` }}
                />
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="lg:col-span-8">
        <div
          aria-hidden="true"
          className="relative flex items-center justify-between"
        >
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
          <span
            className="absolute top-1/2 left-0 h-px w-full origin-left -translate-y-1/2 bg-brand transition-transform duration-700 ease-soft motion-reduce:transition-none"
            style={{ transform: `scaleX(${progress})` }}
          />
          {steps.map((step, stepIndex) => (
            <span
              key={step.title}
              className={cn(
                "relative size-3 rounded-full border-2 transition-colors duration-500",
                stepIndex <= index
                  ? "border-brand bg-brand"
                  : "border-border bg-background",
                stepIndex === index && "ring-4 ring-brand/25"
              )}
            />
          ))}
        </div>

        {steps.map((step, stepIndex) => (
          <div
            key={step.title}
            role="tabpanel"
            id={`${id}-panel-${stepIndex}`}
            aria-labelledby={`${id}-tab-${stepIndex}`}
            hidden={stepIndex !== index}
            className="mt-10 lg:mt-14"
          >
            <p
              aria-hidden="true"
              className="font-mono text-sm text-brand tabular-nums"
            >
              {number(stepIndex)} / {number(steps.length - 1)}
            </p>
            <h3 className="mt-3 text-h2">{step.title}</h3>
            <p className="mt-4 max-w-2xl text-lead text-pretty">{step.body}</p>
          </div>
        ))}

        {motionAllowed ? (
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            className="mt-8 inline-flex size-11 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:text-foreground"
            aria-label={paused ? "Play" : "Pause"}
          >
            {paused ? (
              <Play className="size-4" aria-hidden="true" />
            ) : (
              <Pause className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  )
}
