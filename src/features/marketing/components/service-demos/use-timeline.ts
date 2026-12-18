"use client"

import { useEffect, useState } from "react"

function useMotionAllowed() {
  const [allowed, setAllowed] = useState<boolean | null>(null)
  useEffect(() => {
    setAllowed(
      !(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true)
    )
  }, [])
  return allowed
}

export function useTimeline({
  steps,
  stepMs,
}: {
  steps: number
  stepMs: number
}) {
  const motion = useMotionAllowed()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (motion === null) return
    if (!motion) {
      setShown(steps)
      return
    }
    if (shown >= steps) return
    const timer = setTimeout(() => setShown((current) => current + 1), stepMs)
    return () => clearTimeout(timer)
  }, [motion, shown, steps, stepMs])

  return {
    shown,
    done: shown >= steps,
    motion: motion ?? false,
    replay: () => setShown(motion ? 0 : steps),
  }
}
