"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import {
  gridLayout,
  noise,
  pointerGlow,
  streakGlow,
  sweepGlow,
} from "./signal-patterns"

const FRAME_MS = 50
const CORNER = [1, 1] as const
const POINTER_RADIUS = 140

const toneOf = (canvas: HTMLCanvasElement, token: string) =>
  getComputedStyle(canvas).getPropertyValue(token).trim() || "220 100% 72%"

export function SignalGrid({
  tone = "--brand",
  cell = 22,
  origin = CORNER,
  peak = 0.85,
  base = 0.06,
  mode = "wave",
  pointer = false,
  className,
}: {
  tone?: string
  cell?: number
  origin?: readonly [number, number]
  peak?: number
  base?: number
  mode?: "wave" | "streaks" | "sweep"
  pointer?: boolean
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext?.("2d")
    if (!canvas || !context) return
    const still =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    const hue = toneOf(canvas, tone)
    const size = { width: 0, height: 0 }
    const state: {
      frame: number
      last: number
      visible: boolean
      pointer: { x: number; y: number } | null
    } = { frame: 0, last: 0, visible: true, pointer: null }
    const tracksPointer =
      pointer &&
      !still &&
      (window.matchMedia?.("(pointer: fine)").matches ?? false)
    const onPointerMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      state.pointer = {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      }
    }
    const onPointerLeave = () => {
      state.pointer = null
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      size.width = canvas.clientWidth
      size.height = canvas.clientHeight
      canvas.width = Math.round(size.width * ratio)
      canvas.height = Math.round(size.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const draw = (time: number) => {
      const { width, height } = size
      context.clearRect(0, 0, width, height)
      const t = time / 1000
      const { columns, rows, offsetX, offsetY } = gridLayout({
        width,
        height,
        cell,
        origin,
      })
      const [ox, oy] = origin
      const fromX = width * ox
      const fromY = height * oy
      const reach = Math.hypot(
        width * Math.max(ox, 1 - ox),
        height * Math.max(oy, 1 - oy)
      )
      for (let col = 0; col < columns; col++) {
        for (let row = 0; row < rows; row++) {
          const x = offsetX + col * cell
          const y = offsetY + row * cell
          const seed = noise(col, row)
          const distance = Math.hypot(fromX - x, fromY - y) / reach
          const wave = 0.5 + 0.5 * Math.sin(t * 0.9 - distance * 14 + seed * 2)
          const glow =
            mode === "streaks"
              ? streakGlow({ col, row, t, columns })
              : mode === "sweep"
                ? sweepGlow({ col, t, columns }) * (0.35 + 0.65 * seed)
                : wave ** 6 * (1 - distance) ** 1.5
          const twinkle =
            seed > 0.94 ? 0.25 * (0.5 + 0.5 * Math.sin(t * 1.6 + seed * 40)) : 0
          const near = pointerGlow({
            x: x + cell / 2,
            y: y + cell / 2,
            pointer: state.pointer,
            radius: POINTER_RADIUS,
          })
          const alpha = Math.min(
            base + glow * 0.75 + twinkle + near * 0.45,
            peak
          )
          context.fillStyle = `hsl(${hue} / ${alpha.toFixed(3)})`
          context.fillRect(x + 1, y + 1, cell - 3, cell - 3)
        }
      }
    }

    const loop = (time: number) => {
      state.frame = requestAnimationFrame(loop)
      if (!state.visible || document.hidden || time - state.last < FRAME_MS)
        return
      state.last = time
      draw(time)
    }

    resize()
    draw(2000)
    const resizer = new ResizeObserver(() => {
      resize()
      draw(state.last || 2000)
    })
    resizer.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry?.isIntersecting ?? false
    })
    observer.observe(canvas)
    if (!still) state.frame = requestAnimationFrame(loop)
    if (tracksPointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true })
      document.documentElement.addEventListener("pointerleave", onPointerLeave)
    }
    return () => {
      cancelAnimationFrame(state.frame)
      window.removeEventListener("pointermove", onPointerMove)
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      )
      resizer.disconnect()
      observer.disconnect()
    }
  }, [tone, cell, origin, peak, base, mode, pointer])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className
      )}
    />
  )
}
