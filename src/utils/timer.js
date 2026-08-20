export function minutesToSeconds(minutes) {
  const value = Number(minutes)
  if (!Number.isFinite(value) || value <= 0) {
    return 0
  }
  return Math.round(value * 60)
}

export function formatSeconds(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const hours = String(Math.floor(safeSeconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((safeSeconds % 3600) / 60)).padStart(2, '0')
  const seconds = String(safeSeconds % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export function clampMinutes(value, fallback) {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return fallback
  }
  return Math.min(180, Math.max(1, Math.round(numberValue)))
}

