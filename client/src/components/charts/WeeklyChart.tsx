import { useState } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import { formatShortDate } from '../../utils/format'
import { columnPath, niceTicks, pct } from './chartUtils'

const H = 220
const PAD = { top: 20, right: 12, bottom: 28, left: 32 }
const BAR_MAX = 24

interface Week {
  weekStart: string
  count: number
}

const weekLabel = (iso: string) => formatShortDate(`${iso}T00:00:00Z`)

/** Workouts per week as columns; each column shows its value on hover/focus. */
export default function WeeklyChart({ data }: { data: Week[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [ref, W] = useElementWidth<HTMLDivElement>()

  const max = Math.max(...data.map((d) => d.count), 3)
  const ticks = niceTicks(0, max, 3).filter((t) => Number.isInteger(t))
  const yMax = ticks[ticks.length - 1]
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const band = innerW / data.length
  const barW = Math.min(BAR_MAX, band * 0.6)
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH
  const lastIndex = data.length - 1

  const hovered = active === null ? null : data[active]

  return (
    <div className="chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Workouts per week for the last 8 weeks">
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === 0 ? 'baseline' : 'grid-line'} x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
              {t}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = PAD.left + band * i + band / 2
          const h = y(0) - y(d.count)
          return (
            <g key={d.weekStart} className={active === i ? 'bar-hover' : undefined}>
              {d.count > 0 && <path className="series-fill" d={columnPath(cx - barW / 2, y(d.count), barW, h)} />}
              {i === lastIndex && d.count > 0 && (
                <text className="value-label" x={cx} y={y(d.count) - 6} textAnchor="middle">
                  {d.count}
                </text>
              )}
              <text x={cx} y={H - 8} textAnchor="middle">
                {i === lastIndex ? 'This week' : i % 2 === lastIndex % 2 ? weekLabel(d.weekStart) : ''}
              </text>
              <rect
                className="hit"
                x={PAD.left + band * i}
                y={PAD.top}
                width={band}
                height={innerH}
                tabIndex={0}
                aria-label={`Week of ${weekLabel(d.weekStart)}: ${d.count} workouts`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              />
            </g>
          )
        })}
      </svg>
      {hovered && active !== null && (
        <div
          className="tooltip"
          style={{ left: pct(PAD.left + band * active + band / 2, W), top: pct(y(hovered.count), H) }}
        >
          <strong>
            {hovered.count} {hovered.count === 1 ? 'workout' : 'workouts'}
          </strong>
          <span>Week of {weekLabel(hovered.weekStart)}</span>
        </div>
      )}
      <details className="table-toggle">
        <summary>Show as table</summary>
        <table className="data-table">
          <thead>
            <tr>
              <th>Week of</th>
              <th>Workouts</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.weekStart}>
                <td>{weekLabel(d.weekStart)}</td>
                <td>{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
