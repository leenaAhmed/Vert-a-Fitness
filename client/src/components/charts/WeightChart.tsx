import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useElementWidth } from '../../hooks/useElementWidth'
import type { WeightLog } from '../../types'
import { formatDate, formatNumber, formatShortDate } from '../../utils/format'
import { niceTicks, pct } from './chartUtils'

const H = 220
const PAD = { top: 16, right: 64, bottom: 28, left: 40 }

/** Weight over time: one 2px line, a light area wash, crosshair + tooltip on hover. */
export default function WeightChart({ data }: { data: WeightLog[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [ref, W] = useElementWidth<HTMLDivElement>()

  if (data.length < 2) {
    return (
      <div className="chart" ref={ref}>
        <p className="muted small" style={{ padding: '32px 0', textAlign: 'center' }}>
          Log your weight at least twice to see your trend.
        </p>
      </div>
    )
  }

  const times = data.map((d) => Date.parse(d.loggedAt))
  const weights = data.map((d) => d.weightKg)
  const ticks = niceTicks(Math.min(...weights) - 0.5, Math.max(...weights) + 0.5, 4)
  const yMin = ticks[0]
  const yMax = ticks[ticks.length - 1]
  const tMin = times[0]
  const tMax = times[times.length - 1]

  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const x = (t: number) => PAD.left + (tMax === tMin ? innerW / 2 : ((t - tMin) / (tMax - tMin)) * innerW)
  const y = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH

  const points = data.map((d, i) => ({ x: x(times[i]), y: y(d.weightKg), d }))
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join('')
  const area = `${line}L${points[points.length - 1].x},${PAD.top + innerH}L${points[0].x},${PAD.top + innerH}Z`
  const last = points[points.length - 1]

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    let nearest = 0
    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i].x - px) < Math.abs(points[nearest].x - px)) nearest = i
    }
    setActive(nearest)
  }

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    if (e.key === 'ArrowLeft') setActive((a) => Math.max(0, (a ?? points.length) - 1))
    if (e.key === 'ArrowRight') setActive((a) => Math.min(points.length - 1, (a ?? -1) + 1))
  }

  const hovered = active === null ? null : points[active]

  return (
    <div className="chart" ref={ref}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Weight from ${formatDate(data[0].loggedAt)} to ${formatDate(last.d.loggedAt)}: ${weights[0]} kg to ${last.d.weightKg} kg`}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive(points.length - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={onKeyDown}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === yMin ? 'baseline' : 'grid-line'} x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 6} textAnchor="start">
          {formatShortDate(data[0].loggedAt)}
        </text>
        <text x={last.x} y={H - 6} textAnchor="end">
          {formatShortDate(last.d.loggedAt)}
        </text>

        <path className="series-area" d={area} />
        <path className="series-line" d={line} />
        <circle className="dot" cx={last.x} cy={last.y} r={4} />
        <text className="value-label" x={last.x + 10} y={last.y} dominantBaseline="middle">
          {formatNumber(last.d.weightKg)} kg
        </text>

        {hovered && (
          <>
            <line className="crosshair" x1={hovered.x} x2={hovered.x} y1={PAD.top} y2={PAD.top + innerH} />
            <circle className="dot" cx={hovered.x} cy={hovered.y} r={5} />
          </>
        )}
      </svg>
      {hovered && (
        <div className="tooltip" style={{ left: pct(hovered.x, W), top: pct(hovered.y, H) }}>
          <strong>{formatNumber(hovered.d.weightKg)} kg</strong>
          <span>{formatDate(hovered.d.loggedAt)}</span>
        </div>
      )}
      <details className="table-toggle">
        <summary>Show as table</summary>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight (kg)</th>
            </tr>
          </thead>
          <tbody>
            {[...data].reverse().map((d) => (
              <tr key={d.loggedAt}>
                <td>{formatDate(d.loggedAt)}</td>
                <td>{formatNumber(d.weightKg)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
