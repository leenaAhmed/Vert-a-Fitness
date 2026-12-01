import { useState } from 'react'
import { Link } from 'react-router-dom'
import { statsApi, workoutsApi } from '../api/endpoints'
import LoadAcrossYear from '../components/charts/LoadAcrossYear'
import YearHeatmap from '../components/charts/YearHeatmap'
import BodyPartBars from '../components/charts/BodyPartBars'
import WeeklyChart from '../components/charts/WeeklyChart'
import WeightChart from '../components/charts/WeightChart'
import ExerciseMedia from '../components/exercises/ExerciseMedia'
import LogWeightForm from '../components/LogWeightForm'
import Spinner from '../components/Spinner'
import { useUser } from '../hooks/useAuth'
import { useApi } from '../hooks/useApi'
import type { Goal } from '../types'
import { formatDate, formatDuration, formatNumber, goalLabel, localDayKey } from '../utils/format'

/** Whether a weight change is progress depends on the goal. */
function weightDeltaIsGood(goal: Goal | null, change: number) {
  if (change === 0) return false
  if (goal === 'lose_weight') return change < 0
  if (goal === 'build_muscle') return change > 0
  return false
}

export default function Analytics() {
  const user = useUser()
  const { data: stats, error, reload } = useApi(statsApi.get)
  const [year] = useState(() => new Date().getFullYear())
  const gymDays = useApi(() => workoutsApi.days(year), [year])
  const dayKeys = new Set(
    (gymDays.data ?? []).filter((t) => new Date(t).getFullYear() === year).map((t) => localDayKey(t)),
  )

  if (error) return <p className="form-error">{error}</p>
  if (!stats) return <Spinner />

  const { body, training } = stats
  const change = body.weightChangeKg ?? 0

  return (
    <section className="stack">
      <div>
        <p className="label">Analytics</p>
        <h1>Your progress</h1>
        <p className="muted" style={{ marginTop: 4 }}>
          Goal: <strong>{goalLabel(user.goal)}</strong>
        </p>
      </div>

      {training.totalWorkouts === 0 && (
        <div className="card empty">
          <h3>No workouts yet</h3>
          <p style={{ marginBottom: 12 }}>Finish your first workout to see your progress here.</p>
          <Link to="/" className="btn">
            Go to training
          </Link>
        </div>
      )}

      <div className="tiles">
        <div className="card tile">
          <span className="label">Weight</span>
          <span className="value">
            {body.weightKg !== null ? formatNumber(body.weightKg) : '—'}
            <small>kg</small>
          </span>
          <span className={`delta${weightDeltaIsGood(user.goal, change) ? ' good' : ''}`}>
            {change === 0 ? 'No change since start' : `${change > 0 ? '+' : '−'}${formatNumber(Math.abs(change))} kg since start`}
          </span>
        </div>
        <div className="card tile">
          <span className="label">BMI</span>
          <span className="value">{body.bmi ?? '—'}</span>
          <span className="delta">{body.bmiCategory}</span>
        </div>
        <div className="card tile">
          <span className="label">Workouts this week</span>
          <span className="value">{training.workoutsThisWeek}</span>
          <span className="delta">{training.totalWorkouts} in total</span>
        </div>
        <div className="card tile">
          <span className="label">Weekly streak</span>
          <span className="value">
            {training.streakWeeks}
            <small>{training.streakWeeks === 1 ? 'week' : 'weeks'}</small>
          </span>
          <span className="delta">Weeks in a row with a workout</span>
        </div>
        <div className="card tile">
          <span className="label">Time trained</span>
          <span className="value">{formatDuration(training.totalMinutes)}</span>
          <span className="delta">{training.totalExercises} exercises done</span>
        </div>
        <div className="card tile">
          <span className="label">Volume lifted</span>
          <span className="value">
            {formatNumber(training.totalVolumeKg, 0)}
            <small>kg</small>
          </span>
          <span className="delta">{training.totalSets} sets · kg × reps</span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <h3>Gym days</h3>
          <p>
            <strong style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>{dayKeys.size}</strong> in {year}
          </p>
        </div>
        <YearHeatmap year={year} days={dayKeys} />
      </div>

      <div className="card">
        <div className="card-title">
          <h3>Your load across the year</h3>
        </div>
        <LoadAcrossYear />
      </div>

      {training.personalBests.length > 0 && (
        <div className="card">
          <div className="card-title">
            <h3>Personal bests</h3>
            <p>heaviest set per exercise</p>
          </div>
          <div className="list-rows">
            {training.personalBests.map((pb) => (
              <div key={pb.exerciseId} className="pb-row">
                <div className="row" style={{ flexWrap: 'nowrap', minWidth: 0 }}>
                  {pb.imageUrl && (
                    <span className="thumb">
                      <ExerciseMedia src={pb.imageUrl} alt="" />
                    </span>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <strong className="capitalize truncate" style={{ display: 'block' }}>
                      {pb.name}
                    </strong>
                    <span className="muted small">{formatDate(pb.date)}</span>
                  </div>
                </div>
                <strong style={{ whiteSpace: 'nowrap' }}>
                  {formatNumber(pb.weightKg)} kg × {pb.reps}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">
            <h3>Weight</h3>
            <p>kg over time</p>
          </div>
          <WeightChart data={body.weightHistory} />
          <div style={{ marginTop: 12 }}>
            <LogWeightForm onLogged={reload} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">
            <h3>Workouts per week</h3>
            <p>last 8 weeks</p>
          </div>
          <WeeklyChart data={training.workoutsPerWeek} />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">
            <h3>Muscles trained</h3>
            <p>exercises completed</p>
          </div>
          <BodyPartBars data={training.bodyParts} />
        </div>
        <div className="card">
          <div className="card-title">
            <h3>Recent workouts</h3>
          </div>
          {training.recent.length === 0 ? (
            <p className="muted small" style={{ padding: '32px 0', textAlign: 'center' }}>
              No workouts yet. Open a program and press <strong>Start workout</strong>.
            </p>
          ) : (
            <div className="list-rows">
              {training.recent.map((w) => (
                <div key={w.id}>
                  <div>
                    <strong>{w.dayName}</strong>
                    <div className="muted small">
                      {w.programName} · {formatDate(w.finishedAt)}
                    </div>
                  </div>
                  <div className="muted small" style={{ textAlign: 'right' }}>
                    {formatDuration(w.durationMin)}
                    <br />
                    {w.exerciseCount} exercises
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
