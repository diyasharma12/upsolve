import { useMemo } from 'react'

interface Props {
  heatmap: Record<string, number>
}

interface Day {
  date: string
  count: number
}

function colorFor(count: number): string {
  if (count <= 0) return '#161b22'
  if (count === 1) return '#0e4429'
  if (count === 2) return '#006d32'
  if (count <= 4) return '#26a641'
  return '#39d353'
}

export default function Heatmap({ heatmap }: Props) {
  const weeks = useMemo(() => {
    const today = new Date()
    const days: Day[] = []
    const totalDays = 371
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      days.push({ date: key, count: heatmap[key] ?? 0 })
    }

    const padded: (Day | null)[] = [...days]
    const firstDow = new Date(days[0].date).getDay()
    for (let i = 0; i < firstDow; i++) padded.unshift(null)

    const result: (Day | null)[][] = []
    for (let i = 0; i < padded.length; i += 7) {
      result.push(padded.slice(i, i + 7))
    }
    return result
  }, [heatmap])

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-[3px]">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day, di) => (
              <div
                key={di}
                title={day ? `${day.date}: ${day.count} solved` : undefined}
                className="w-[10px] h-[10px] rounded-[2px]"
                style={{ background: day ? colorFor(day.count) : 'transparent' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
