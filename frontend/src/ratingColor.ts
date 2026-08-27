export function ratingColor(rating: number | null): string {
  if (rating === null) return '#6b7280'
  if (rating < 1200) return '#9ca3af'
  if (rating < 1400) return '#22c55e'
  if (rating < 1600) return '#06b6d4'
  if (rating < 1900) return '#3b82f6'
  if (rating < 2100) return '#a855f7'
  if (rating < 2400) return '#f97316'
  return '#ef4444'
}
