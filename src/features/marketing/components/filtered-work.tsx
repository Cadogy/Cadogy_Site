"use client"

import { useSearchParams } from "next/navigation"

import { workFilterOf, type WorkFilter } from "../work-layout"

export function FilteredWork({
  views,
}: {
  views: Readonly<Record<WorkFilter, React.ReactNode>>
}) {
  const show = useSearchParams().get("show") ?? undefined
  return views[workFilterOf(show)]
}
