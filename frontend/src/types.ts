export interface Problem {
  id: number
  platform: string
  handle: string
  problem_id: string
  name: string
  url: string
  rating: number | null
  tags: string[]
  solved_at: string
  needs_revisit: boolean
  revisit_note: string
  next_review_date: string | null
  reviewed_count: number
}

export interface Stats {
  total_solved: number
  heatmap: Record<string, number>
  tag_distribution: Record<string, number>
  rating_distribution: Record<string, number>
  current_streak: number
  longest_streak: number
  needs_revisit_count: number
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
