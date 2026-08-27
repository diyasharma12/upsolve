import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fetchStats, syncHandle } from '../api'
import Heatmap from '../components/Heatmap'
import type { Stats } from '../types'

export default function Dashboard({ handle }: { handle: string }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [syncMsg, setSyncMsg] = useState('')

  const load = async () => {
    if (!handle) return
    setLoading(true)
    setError('')
    try {
      setStats(await fetchStats(handle))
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

  const handleSync = async () => {
    if (!handle) return
    setSyncing(true)
    setError('')
    setSyncMsg('')
    try {
      const result = await syncHandle(handle)
      setSyncMsg(`Synced ${result.total} solved problems (${result.created} new).`)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSyncing(false)
    }
  }

  if (!handle) {
    return (
      <div className="text-center py-24 text-gray-400">
        <p className="text-lg">Enter your Codeforces handle up top to get started.</p>
      </div>
    )
  }

  const ratingData = stats
    ? Object.entries(stats.rating_distribution)
        .map(([rating, count]) => ({ rating, count }))
        .sort((a, b) => Number(a.rating) - Number(b.rating))
    : []

  const tagData = stats
    ? Object.entries(stats.tag_distribution)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    : []

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-md text-sm hover:bg-emerald-500/20 disabled:opacity-50 transition"
        >
          {syncing ? 'Syncing…' : 'Sync from Codeforces'}
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-md text-sm">{error}</div>
      )}
      {syncMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-md text-sm">
          {syncMsg}
        </div>
      )}

      {loading && !stats ? (
        <p className="text-gray-400">Loading…</p>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total solved" value={stats.total_solved} />
            <StatCard label="Current streak" value={`${stats.current_streak}d`} />
            <StatCard label="Longest streak" value={`${stats.longest_streak}d`} />
            <StatCard label="To revisit" value={stats.needs_revisit_count} />
          </div>

          <div className="bg-white/5 border border-white/10 rounded-lg p-5">
            <h2 className="text-sm text-gray-400 mb-4">Activity</h2>
            <Heatmap heatmap={stats.heatmap} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-lg p-5">
              <h2 className="text-sm text-gray-400 mb-4">Rating distribution</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ratingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="rating" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #ffffff20' }} />
                  <Bar dataKey="count" fill="#34d399" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg p-5">
              <h2 className="text-sm text-gray-400 mb-4">Top tags</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={tagData} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis type="number" stroke="#6b7280" fontSize={12} allowDecimals={false} />
                  <YAxis dataKey="tag" type="category" stroke="#6b7280" fontSize={12} width={90} />
                  <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #ffffff20' }} />
                  <Bar dataKey="count" fill="#60a5fa" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-2xl font-semibold text-white mt-1">{value}</p>
    </div>
  )
}
