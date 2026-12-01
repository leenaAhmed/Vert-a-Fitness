import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { workoutsApi } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import type { FinishedWorkout } from '../../types'
import { formatNumber, localDayKey } from '../../utils/format'
import { shareText } from '../../utils/share'
import BodyMap from '../BodyMap'
import YearHeatmap from '../charts/YearHeatmap'
import { ClockIcon, FlameIcon, LayersIcon, RepeatIcon, ShareIcon, TrophyIcon } from '../icons'

const monthDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })
const weekdayDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

function durationText(w: FinishedWorkout) {
  const s = Math.max(0, Math.round((Date.parse(w.finishedAt) - Date.parse(w.startedAt)) / 1000))
  return { min: Math.floor(s / 60), sec: s % 60 }
}

/** After finishing: first the year of gym days with today lit up, then the session summary. */
export default function SessionComplete({ workout }: { workout: FinishedWorkout }) {
  const [step, setStep] = useState<'days' | 'summary'>('days')
  return step === 'days' ? (
    <GymDays workout={workout} onContinue={() => setStep('summary')} />
  ) : (
    <Summary workout={workout} />
  )
}

function GymDays({ workout, onContinue }: { workout: FinishedWorkout; onContinue: () => void }) {
  const year = new Date(workout.finishedAt).getFullYear()
  const { data } = useApi(() => workoutsApi.days(year), [year])
  const today = localDayKey(workout.finishedAt)
  const days = new Set((data ?? []).filter((t) => new Date(t).getFullYear() === year).map((t) => localDayKey(t)))
  days.add(today)

  return (
    <div className="complete-page">
      <div className="card complete-card stack">
        <p className="label">Session done · {monthDay(workout.finishedAt)}</p>
        <h1>Today’s square lights up</h1>
        <YearHeatmap year={year} days={days} highlight={today} />
        <p className="gym-days">
          <strong>{data ? days.size : '…'}</strong> gym {days.size === 1 ? 'day' : 'days'} in {year}
        </p>
        <button type="button" className="btn btn-block" onClick={onContinue} autoFocus>
          Continue
        </button>
      </div>
    </div>
  )
}

function Summary({ workout }: { workout: FinishedWorkout }) {
  const navigate = useNavigate()
  const [shareState, setShareState] = useState<string | null>(null)
  const { min, sec } = durationText(workout)
  const record = workout.records[0]

  async function share() {
    const lines = [
      `${workout.dayName} — Vertéa`,
      `${formatNumber(workout.volumeKg, 0)} kg volume · ${workout.setCount} sets · ${workout.reps} reps · ${min} min`,
      ...workout.records.map((r) => `🏆 New record: ${r.name} ${formatNumber(r.weightKg)} kg`),
    ]
    const result = await shareText('My workout', lines.join('\n'))
    setShareState(result === 'copied' ? 'Copied — paste it anywhere' : result === 'failed' ? 'Could not share' : null)
  }

  return (
    <div className="complete-page">
      <div className="spread">
        <p className="label" style={{ color: 'var(--accent)' }}>
          Session complete
        </p>
        <Link to="/" className="btn btn-secondary btn-sm">
          Close
        </Link>
      </div>

      <div className="card stack" style={{ marginTop: 14 }}>
        <p className="label">
          {workout.dayName} · {weekdayDate(workout.finishedAt)}
        </p>
        <BodyMap primary={workout.muscles.primary} secondary={workout.muscles.secondary} />
        {record && (
          <div className="record">
            <TrophyIcon />
            <div className="grow">
              <span className="label" style={{ color: 'var(--accent)' }}>
                New record{workout.records.length > 1 ? `s (${workout.records.length})` : ''}
              </span>
              <strong className="capitalize truncate" style={{ display: 'block' }}>
                {record.name}
              </strong>
              <span className="muted small">
                Your previous record was {formatNumber(record.previous.weightKg)} kg × {record.previous.reps}
              </span>
            </div>
            <strong className="record-kg">{formatNumber(record.weightKg)} kg</strong>
          </div>
        )}
      </div>

      <div className="hero">
        <span className="hero-num">{formatNumber(workout.volumeKg, 0)}</span>
        <span className="label">
          Volume
          <br />
          kg
        </span>
      </div>

      <div className="tiles">
        <div className="card tile icon-tile">
          <ClockIcon />
          <span className="label">Duration</span>
          <span className="value">
            {min}
            <small>min</small> {sec}
            <small>s</small>
          </span>
        </div>
        <div className="card tile icon-tile">
          <LayersIcon />
          <span className="label">Sets</span>
          <span className="value">{workout.setCount}</span>
        </div>
        <div className="card tile icon-tile">
          <RepeatIcon />
          <span className="label">Reps</span>
          <span className="value">{workout.reps}</span>
        </div>
        <div className="card tile icon-tile">
          <FlameIcon />
          <span className="label">Kcal (est.)</span>
          <span className="value">{workout.kcal}</span>
        </div>
      </div>

      <div className="stack-sm" style={{ marginTop: 20 }}>
        <button type="button" className="btn btn-block" onClick={share}>
          Share <ShareIcon width={18} height={18} />
        </button>
        {shareState && (
          <p className="muted small" role="status" style={{ textAlign: 'center' }}>
            {shareState}
          </p>
        )}
        <button type="button" className="btn btn-secondary btn-block" onClick={() => navigate('/')}>
          Done
        </button>
      </div>
    </div>
  )
}
