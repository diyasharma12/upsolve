import type { Paginated, Problem, Stats } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

async function extractError(res: Response): Promise<string> {
  try {
    const data = await res.json()
    return data.error || res.statusText
  } catch {
    return res.statusText
  }
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) throw new Error(await extractError(res))
  return res.json()
}

export async function syncHandle(handle: string) {
  const res = await fetch(`${BASE_URL}/sync/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ handle }),
  })
  if (!res.ok) throw new Error(await extractError(res))
  return res.json() as Promise<{ created: number; updated: number; total: number }>
}

export function fetchStats(handle: string) {
  return apiGet<Stats>(`/stats/?handle=${encodeURIComponent(handle)}`)
}

export function fetchProblems(handle: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams({ handle, ordering: '-solved_at', ...params })
  return apiGet<Paginated<Problem>>(`/problems/?${query.toString()}`)
}

export async function updateProblem(id: number, data: Partial<Problem>) {
  const res = await fetch(`${BASE_URL}/problems/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await extractError(res))
  return res.json() as Promise<Problem>
}
