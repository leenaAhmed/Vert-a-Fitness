import { useState } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import { formatDate, localDayKey } from '../../utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LABEL_H = 14

interface Props {
  year: number
  /** Local day keys ("2026-11-19") with a workout. */
  days: Set<string>
  /** A day to light up, e.g. today after finishing a workout. */
  highlight?: string
}

/** One square per day of the year (weeks as columns, Monday on top); gym days are lit. */
export default function YearHeatmap({ year, days, highlight }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>(320)
  const first = new Date(year, 0, 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const dayCount = Math.round((new Date(year + 1, 0, 1).getTime() - first.getTime()) / 86_400_000)
  const cols = Math.ceil((offset + dayCount) / 7)
  const gap = width < 420 ? 1.5 : 2.5
  const cell = Math.max(2, (width - gap * (cols - 1)) / cols)
  const step = cell + gap
  const height = LABEL_H + 7 * step - gap
  const [todayKey] = useState(() => localDayKey(new Date()))

  const cells = Array.from({ length: dayCount }, (_, i) => {
    const date = new Date(year, 0, 1 + i)
    const key = localDayKey(date)
    const index = offset + i
    return { key, date, x: Math.floor(index / 7) * step, y: LABEL_H + (index % 7) * step }
  })
  const monthStarts = MONTHS.map((label, m) => {
    const dayOfYear = Math.round((new Date(year, m, 1).getTime() - first.getTime()) / 86_400_000)
    return { label, x: Math.floor((offset + dayOfYear) / 7) * step }
  })
  const lit = cells.filter((c) => days.has(c.key))

  return (
    <div className="year-heatmap" ref={ref}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={`${lit.length} gym days in ${year}`}
      >
        {monthStarts.map((m) => (
          <text key={m.label} x={m.x} y={9} className="hm-month">
            {m.label}
          </text>
        ))}
        {cells.map((c) => {
          const on = days.has(c.key)
          const cls = on
            ? c.key === highlight
              ? 'hm-day on today'
              : 'hm-day on'
            : c.key > todayKey
              ? 'hm-day future'
              : 'hm-day'
          return (
            <rect key={c.key} x={c.x} y={c.y} width={cell} height={cell} rx={Math.min(1.5, cell / 4)} className={cls}>
              {on && <title>{formatDate(c.date.toISOString())}</title>}
            </rect>
          )
        })}
      </svg>
      {lit.length > 0 && (
        <details className="table-toggle">
          <summary>Show gym days as a list</summary>
          <p className="small" style={{ marginTop: 6 }}>
            {lit.map((c) => formatDate(c.date.toISOString())).join(' · ')}
          </p>
        </details>
      )}
    </div>
  )
}
