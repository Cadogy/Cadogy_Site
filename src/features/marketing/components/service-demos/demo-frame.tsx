import { RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"

export function DemoFrame({
  label,
  terminal = false,
  onReplay,
  children,
}: {
  label: React.ReactNode
  terminal?: boolean
  onReplay: () => void
  children: React.ReactNode
}) {
  return (
    <div className="isolate flex min-h-80 transform-gpu flex-col overflow-hidden rounded-media border bg-card lg:aspect-video">
      <div className="flex items-center gap-3 px-4 py-2">
        {terminal ? (
          <span aria-hidden="true" className="flex gap-1.5">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-2 rounded-full bg-muted-foreground/30"
              />
            ))}
          </span>
        ) : null}
        <span
          className={cn(
            "flex min-w-0 items-center gap-2 text-xs text-muted-foreground",
            terminal && "font-mono"
          )}
        >
          {label}
        </span>
        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay"
          className="ml-auto grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div
        className={cn(
          "flex flex-1 flex-col border-t p-5",
          terminal ? "font-mono text-xs leading-relaxed sm:text-sm" : "text-sm"
        )}
      >
        {children}
      </div>
    </div>
  )
}
