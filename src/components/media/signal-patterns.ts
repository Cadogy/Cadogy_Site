export const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

const STREAK_ROW_SHARE = 0.35
const STREAK_TAIL = 8

export const streakGlow = ({
  col,
  row,
  t,
  columns,
}: {
  col: number
  row: number
  t: number
  columns: number
}) => {
  if (noise(0, row) > STREAK_ROW_SHARE) return 0
  const speed = 6 + noise(row, 1) * 8
  const span = columns * 2 + STREAK_TAIL
  const head = ((t * speed + noise(row, 2) * span) % span) - STREAK_TAIL
  const behind = head - col
  if (behind < 0 || behind >= STREAK_TAIL) return 0
  return (1 - behind / STREAK_TAIL) ** 1.5
}

const SWEEP_SPEED = 12
const SWEEP_BAND = 8

export const sweepGlow = ({
  col,
  t,
  columns,
}: {
  col: number
  t: number
  columns: number
}) => {
  const span = columns + SWEEP_BAND * 2
  const center = ((t * SWEEP_SPEED) % span) - SWEEP_BAND
  return Math.max(0, 1 - Math.abs(col - center) / SWEEP_BAND) ** 2
}

export const pointerGlow = ({
  x,
  y,
  pointer,
  radius,
}: {
  x: number
  y: number
  pointer: { readonly x: number; readonly y: number } | null
  radius: number
}) =>
  pointer
    ? Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - y) / radius) ** 2
    : 0

export const gridLayout = ({
  width,
  height,
  cell,
  origin,
}: {
  width: number
  height: number
  cell: number
  origin: readonly [number, number]
}) => {
  const columns = Math.floor(width / cell)
  const rows = Math.floor(height / cell)
  return {
    columns,
    rows,
    offsetX: (width - columns * cell) * origin[0],
    offsetY: (height - rows * cell) * origin[1],
  }
}
