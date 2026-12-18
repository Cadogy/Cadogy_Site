type Relationship = "Our product" | "Client work"

export type WorkFilter = "all" | "products" | "client"

export type TileSize = "featured" | "tile" | "wide"

export const workFilterOf = (value: string | undefined): WorkFilter =>
  value === "products" || value === "client" ? value : "all"

const RELATIONSHIP: Record<Exclude<WorkFilter, "all">, Relationship> = {
  products: "Our product",
  client: "Client work",
}

export const filterWork = <T extends { readonly relationship: Relationship }>(
  studies: readonly T[],
  filter: WorkFilter
): readonly T[] =>
  filter === "all"
    ? studies
    : studies.filter((study) => study.relationship === RELATIONSHIP[filter])

const sizeAt = (index: number, count: number): TileSize => {
  const row = Math.floor(index / 2)
  const isLastAlone = index === count - 1 && index % 2 === 0
  if (isLastAlone) return "wide"
  const featuredFirst = row % 2 === 0
  return (index % 2 === 0) === featuredFirst ? "featured" : "tile"
}

export const layoutWork = <T>(studies: readonly T[]) =>
  studies.map((study, index) => ({
    study,
    size: sizeAt(index, studies.length),
  }))
