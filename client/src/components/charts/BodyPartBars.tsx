import { useElementWidth } from '../../hooks/useElementWidth'

const ROW_H = 30
const BAR_H = 16
const LABEL_W = 96
const VALUE_W = 36

/** Horizontal bars, one per body part, each with its value at the tip. */
export default function BodyPartBars({ data }: { data: { bodyPart: string; count: number }[] }) {
  const [ref, W] = useElementWidth<HTMLDivElement>()

  if (!data.length) {
    return (
      <div className="chart" ref={ref}>
        <p className="muted small" style={{ padding: '32px 0', textAlign: 'center' }}>
          Finish a workout to see which muscles you train most.
        </p>
      </div>
    )
  }
  const max = Math.max(...data.map((d) => d.count))
  const innerW = W - LABEL_W - VALUE_W
  const H = data.length * ROW_H

  return (
    <div className="chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Exercises completed per body part">
        <line className="baseline" x1={LABEL_W} x2={LABEL_W} y1={0} y2={H} />
        {data.map((d, i) => {
          const w = Math.max(2, (d.count / max) * innerW)
          const cy = i * ROW_H + ROW_H / 2
          const y = cy - BAR_H / 2
          const r = Math.min(4, w / 2)
          return (
            <g key={d.bodyPart}>
              <title>{`${d.bodyPart}: ${d.count} exercises`}</title>
              <text x={LABEL_W - 8} y={cy} textAnchor="end" dominantBaseline="middle" style={{ textTransform: 'capitalize' }}>
                {d.bodyPart}
              </text>
              <path
                className="series-fill"
                d={`M${LABEL_W},${y}H${LABEL_W + w - r}Q${LABEL_W + w},${y} ${LABEL_W + w},${y + r}V${y + BAR_H - r}Q${LABEL_W + w},${y + BAR_H} ${LABEL_W + w - r},${y + BAR_H}H${LABEL_W}Z`}
              />
              <text className="value-label" x={LABEL_W + w + 6} y={cy} dominantBaseline="middle">
                {d.count}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
