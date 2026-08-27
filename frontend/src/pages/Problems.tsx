import { useEffect, useState } from 'react'
import { fetchProblems, updateProblem } from '../api'
import { ratingColor } from '../ratingColor'
import type { Problem } from '../types'

const PAGE_SIZE = 50

export default function Problems({ handle }: { handle: string }) {
  const [problems, setProblems] = useState<Problem[]>([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async (targetPage = page) => {
    if (!handle) return
    setLoading(true)
    setError('')
    try {
      const params: Record<string, string> = { page: String(targetPage) }
      if (search) params.search = search
      if (tag) params.tag = tag
      const data = await fetchProblems(handle, params)
      setProblems(data.results)
      setCount(data.count)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle, page])

  const applyFilters = () => {
    setPage(1)
    load(1)
  }

  const toggleRevisit = async (p: Problem) => {
    const updated = await updateProblem(p.id, { needs_revisit: !p.needs_revisit })
    setProblems((prev) => prev.map((x) => (x.id === p.id ? updated : x)))
  }

  if (!handle) {
    return <p className="text-gray-400 text-center py-24">Enter a Codeforces handle to see your solved problems.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          placeholder="Search by name…"
          className="bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:border-emerald-400/50"
        />
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          placeholder="Filter by tag…"
          className="bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm w-48 focus:outline-none focus:border-emerald-400/50"
        />
        <button onClick={applyFilters} className="bg-white/10 px-4 py-2 rounded-md text-sm hover:bg-white/20 transition">
          Filter
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-md text-sm">{error}</div>
      )}

      <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-gray-400 text-left">
            <tr>
              <th className="px-4 py-2 font-normal">Problem</th>
              <th className="px-4 py-2 font-normal">Rating</th>
              <th className="px-4 py-2 font-normal">Tags</th>
              <th className="px-4 py-2 font-normal">Solved</th>
              <th className="px-4 py-2 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {problems.map((p) => (
              <tr key={p.id} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-2">
                  <a href={p.url} target="_blank" rel="noreferrer" className="text-gray-200 hover:text-emerald-400">
                    <span className="mono text-gray-500 mr-2">{p.problem_id}</span>
                    {p.name}
                  </a>
                </td>
                <td className="px-4 py-2">
                  {p.rating ? (
                    <span style={{ color: ratingColor(p.rating) }}>{p.rating}</span>
                  ) : (
                    <span className="text-gray-600">—</span>
                  )}
                </td>
                <td className="px-4 py-2 text-gray-400 text-xs">{p.tags.slice(0, 3).join(', ')}</td>
                <td className="px-4 py-2 text-gray-500 text-xs">{new Date(p.solved_at).toLocaleDateString()}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => toggleRevisit(p)}
                    className={`text-xs px-2 py-1 rounded transition ${
                      p.needs_revisit ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {p.needs_revisit ? '★ flagged' : '☆ flag'}
                  </button>
                </td>
              </tr>
            ))}
            {!loading && problems.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  No problems found. Try syncing from the dashboard first.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>{count} problems</span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded bg-white/5 disabled:opacity-30"
          >
            Prev
          </button>
          <button
            disabled={page * PAGE_SIZE >= count}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded bg-white/5 disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
