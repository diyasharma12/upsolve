import { useEffect, useState } from 'react'
import { fetchProblems, updateProblem } from '../api'
import { ratingColor } from '../ratingColor'
import type { Problem } from '../types'

const INTERVALS = [1, 3, 7, 16, 35, 90]

function nextInterval(reviewedCount: number) {
  return INTERVALS[Math.min(reviewedCount, INTERVALS.length - 1)]
}

export default function Revisit({ handle }: { handle: string }) {
  const [problems, setProblems] = useState<Problem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    if (!handle) return
    setLoading(true)
    setError('')
    try {
      const data = await fetchProblems(handle, {
        needs_revisit: 'true',
        ordering: 'next_review_date',
        page_size: '200',
      })
      setProblems(data.results)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle])

  const today = new Date().toISOString().slice(0, 10)

  const markReviewed = async (p: Problem) => {
    const days = nextInterval(p.reviewed_count)
    const next = new Date()
    next.setDate(next.getDate() + days)
    const updated = await updateProblem(p.id, {
      reviewed_count: p.reviewed_count + 1,
      next_review_date: next.toISOString().slice(0, 10),
    })
    setProblems((prev) => prev.map((x) => (x.id === p.id ? updated : x)))
  }

  const clearFlag = async (p: Problem) => {
    await updateProblem(p.id, { needs_revisit: false, next_review_date: null, reviewed_count: 0 })
    setProblems((prev) => prev.filter((x) => x.id !== p.id))
  }

  const editNote = (p: Problem, note: string) => {
    setProblems((prev) => prev.map((x) => (x.id === p.id ? { ...x, revisit_note: note } : x)))
  }

  const saveNote = async (p: Problem) => {
    await updateProblem(p.id, { revisit_note: p.revisit_note })
  }

  if (!handle) {
    return <p className="text-gray-400 text-center py-24">Enter a Codeforces handle to see your revisit queue.</p>
  }

  const due = problems.filter((p) => !p.next_review_date || p.next_review_date <= today)
  const scheduled = problems.filter((p) => p.next_review_date && p.next_review_date > today)

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-white">Revisit queue</h1>
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-md text-sm">{error}</div>
      )}
      {loading && <p className="text-gray-400">Loading…</p>}
      {!loading && problems.length === 0 && (
        <p className="text-gray-500 text-sm">
          Nothing flagged yet — go to Problems and flag anything you want to revisit.
        </p>
      )}

      <Section
        title={`Due now (${due.length})`}
        problems={due}
        onReview={markReviewed}
        onClear={clearFlag}
        onNoteChange={editNote}
        onNoteSave={saveNote}
      />
      <Section
        title={`Scheduled (${scheduled.length})`}
        problems={scheduled}
        onReview={markReviewed}
        onClear={clearFlag}
        onNoteChange={editNote}
        onNoteSave={saveNote}
        muted
      />
    </div>
  )
}

function Section({
  title,
  problems,
  onReview,
  onClear,
  onNoteChange,
  onNoteSave,
  muted,
}: {
  title: string
  problems: Problem[]
  onReview: (p: Problem) => void
  onClear: (p: Problem) => void
  onNoteChange: (p: Problem, note: string) => void
  onNoteSave: (p: Problem) => void
  muted?: boolean
}) {
  if (problems.length === 0) return null
  return (
    <div>
      <h2 className="text-sm text-gray-400 mb-3">{title}</h2>
      <div className="space-y-2">
        {problems.map((p) => (
          <div key={p.id} className={`bg-white/5 border border-white/10 rounded-lg p-4 ${muted ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between gap-4">
              <a href={p.url} target="_blank" rel="noreferrer" className="text-gray-200 hover:text-emerald-400 text-sm">
                <span className="mono text-gray-500 mr-2">{p.problem_id}</span>
                {p.name}
              </a>
              {p.rating && (
                <span className="text-xs" style={{ color: ratingColor(p.rating) }}>
                  {p.rating}
                </span>
              )}
            </div>
            <textarea
              value={p.revisit_note}
              onChange={(e) => onNoteChange(p, e.target.value)}
              onBlur={() => onNoteSave(p)}
              placeholder="Why does this need another look?"
              rows={2}
              className="w-full mt-2 bg-black/20 border border-white/10 rounded-md px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-emerald-400/50"
            />
            <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
              <span>{p.next_review_date ? `Next: ${p.next_review_date}` : 'Not scheduled'}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => onReview(p)}
                  className="px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"
                >
                  Solved again
                </button>
                <button
                  onClick={() => onClear(p)}
                  className="px-3 py-1 rounded bg-white/5 text-gray-400 hover:text-white transition"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
