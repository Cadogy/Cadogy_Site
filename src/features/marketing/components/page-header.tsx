import { SignalGrid } from "@/components/media/signal-grid"

const FROM_TOP_RIGHT = [1, 0.25] as const

export function PageHeader({
  label,
  title,
  accent,
  lead,
  signal,
  children,
}: {
  label: string
  title: string
  accent?: string
  lead: string
  signal?: "wave" | "streaks" | "sweep"
  children?: React.ReactNode
}) {
  const header = (
    <header className="container-page pt-20 pb-16 md:pt-28 md:pb-20 xl:pt-36">
      <p className="text-meta">{label}</p>
      <h1 className="mt-5 max-w-5xl text-h1">
        {title}
        {accent ? (
          <>
            {" "}
            <span className="text-muted-foreground">{accent}</span>
          </>
        ) : null}
      </h1>
      <p className="mt-7 max-w-2xl text-lead">{lead}</p>
      {children}
    </header>
  )
  if (!signal) return header
  return (
    <div className="relative isolate overflow-clip bg-background">
      <SignalGrid
        origin={FROM_TOP_RIGHT}
        peak={0.3}
        base={0.012}
        mode={signal}
        pointer
        className="-z-10 [mask-image:radial-gradient(ellipse_45%_30%_at_100%_0%,black_10%,transparent)] lg:[mask-image:radial-gradient(ellipse_45%_80%_at_100%_30%,black_20%,transparent)]"
      />
      {header}
    </div>
  )
}
