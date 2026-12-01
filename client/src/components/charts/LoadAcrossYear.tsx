import { useState } from 'react'
import { statsApi } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import { formatNumber } from '../../utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const STORAGE_KEY = 'vertea.loadExercise'

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}
function save(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // only a convenience
  }
}

type Month = { label: string; kg: number | null; state: 'logged' | 'carried' | 'empty' | 'future' }

/**
 * The heaviest weight lifted each month for one exercise, drawn as barbells.
 * A month without a session keeps the previous month's load; months before
 * the first session (and future months) are empty.
 */
export default function LoadAcrossYear() {
  const [{ year, thisMonth }] = useState(() => ({ year: new Date().getFullYear(), thisMonth: new Date().getMonth() }))
  const lifts = useApi(statsApi.lifts)
  const [selected, setSelected] = useState<string | null>(readSaved)
  const exerciseId =
    lifts.data?.find((l) => l.exerciseId === selected)?.exerciseId ?? lifts.data?.[0]?.exerciseId ?? null
  const load = useApi(
    () => (exerciseId ? statsApi.load(exerciseId, year) : Promise.resolve(null)),
    [exerciseId, year],
  )

  if (lifts.data && lifts.data.length === 0) {
    return <p className="muted small">Log a workout with weights to see your load across the year.</p>
  }

  const best = new Array<number | null>(12).fill(null)
  for (const s of load.data?.exerciseId === exerciseId ? load.data.sets : []) {
    const d = new Date(s.performedAt)
    if (d.getFullYear() !== year) continue
    const m = d.getMonth()
    best[m] = Math.max(best[m] ?? 0, s.weightKg)
  }
  const months: Month[] = []
  for (let m = 0; m < 12; m++) {
    const label = MONTHS[m]
    const previous = months[m - 1]?.kg ?? null
    if (m > thisMonth) months.push({ label, kg: null, state: 'future' })
    else if (best[m] !== null) months.push({ label, kg: best[m], state: 'logged' })
    else if (previous !== null) months.push({ label, kg: previous, state: 'carried' })
    else months.push({ label, kg: null, state: 'empty' })
  }
  const max = Math.max(1, ...months.map((m) => m.kg ?? 0))
  const logged = months.filter((m) => m.state === 'logged')
  const change = logged.length >= 2 ? logged.at(-1)!.kg! - logged[0].kg! : null

  return (
    <div className="load-year">
      <div className="chips" role="tablist" aria-label="Exercise">
        {lifts.data?.map((l) => (
          <button
            key={l.exerciseId}
            type="button"
            role="tab"
            aria-selected={l.exerciseId === exerciseId}
            className={`chip${l.exerciseId === exerciseId ? ' on' : ''}`}
            onClick={() => {
              setSelected(l.exerciseId)
              save(l.exerciseId)
            }}
          >
            {l.name}
          </button>
        ))}
      </div>

      <div className="load-rows" style={{ opacity: load.loading ? 0.5 : 1 }}>
        {months.map((m) => {
          const plate = m.kg === null ? 0.45 : 0.45 + 0.55 * (m.kg / max)
          return (
            <div key={m.label} className={`load-row lr-${m.state}`}>
              <span className="label">{m.label}</span>
              <span className="barbell" aria-hidden>
                <i className="plate" style={{ height: `${plate * 100}%` }} />
                <i className="collar" />
                <i className="bar" />
                <i className="collar" />
                <i className="plate" style={{ height: `${plate * 100}%` }} />
              </span>
              <strong className="kg">
                {m.kg === null ? '–' : formatNumber(m.kg)}
                {m.state === 'carried' && <span className="sr-only"> (no session, previous month)</span>}
              </strong>
            </div>
          )
        })}
      </div>

      <div className="spread load-foot">
        <span className="muted">Across the year · heaviest set per month (kg)</span>
        <strong className={change !== null && change > 0 ? 'up' : ''}>
          {change === null ? '—' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change))} kg`}
        </strong>
      </div>
    </div>
  )
}
