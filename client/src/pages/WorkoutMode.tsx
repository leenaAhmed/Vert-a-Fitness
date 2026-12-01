import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { workoutsApi } from '../api/endpoints'
import ExerciseMedia from '../components/exercises/ExerciseMedia'
import ExerciseModal from '../components/exercises/ExerciseModal'
import MediaCredit from '../components/exercises/MediaCredit'
import { CheckIcon, ChevronLeftIcon, CloseIcon, InfoIcon, RestoreIcon } from '../components/icons'
import AlertDialog from '../components/AlertDialog'
import { Lightbox } from '../components/Modal'
import SessionComplete from '../components/workout/SessionComplete'
import type { FinishedWorkout } from '../types'
import {
  activeWorkout,
  finishedSets,
  useActiveWorkout,
  weightOptional,
  type ActiveExercise,
  type ActiveWorkout,
  type SetEntry,
} from '../utils/activeWorkout'
import { formatClock, formatNumber, formatShortDate } from '../utils/format'

const REST_STEP_MS = 15_000

/** Keeps only digits and one decimal point (a comma counts as a point). */
const cleanNumber = (value: string, decimals: boolean) => {
  const v = value.replace(',', '.').replace(decimals ? /[^\d.]/g : /\D/g, '')
  const [whole, ...rest] = v.split('.')
  return decimals && rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole
}

const isExerciseDone = (e: ActiveExercise) => e.sets.length > 0 && e.sets.every((s) => s.done)

function update(fn: (w: ActiveWorkout) => ActiveWorkout) {
  activeWorkout.update((w) => ({ ...fn(w), lastActivityAt: new Date().toISOString() }))
}

function updateSets(index: number, fn: (sets: SetEntry[], ex: ActiveExercise) => SetEntry[]) {
  update((w) => ({
    ...w,
    exercises: w.exercises.map((e, i) => (i === index ? { ...e, sets: fn(e.sets, e) } : e)),
  }))
}

export default function WorkoutMode() {
  const workout = useActiveWorkout()
  const navigate = useNavigate()
  const [now, setNow] = useState(() => Date.now())
  const [showRestored, setShowRestored] = useState(() => activeWorkout.wasRestored())
  const [zoomed, setZoomed] = useState(false)
  const [howTo, setHowTo] = useState(false)
  const [finished, setFinished] = useState<FinishedWorkout | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The set being edited; by default the first set that is not done yet.
  const [editing, setEditing] = useState<{ ex: number; set: number } | null>(null)
  const [alert, setAlert] = useState<{ title: string; message: string } | null>(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])

  // Each exercise starts at the top of the page.
  const current = workout?.current
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [current])

  if (finished) return <SessionComplete workout={finished} />
  if (!workout) return <Navigate to="/" replace />

  const index = workout.current
  const ex = workout.exercises[index]
  const total = workout.exercises.length
  const restLeft = workout.restEndsAt ? Date.parse(workout.restEndsAt) - now : null

  const firstOpen = ex.sets.findIndex((s) => !s.done)
  const activeSet = editing?.ex === index && editing.set < ex.sets.length ? editing.set : firstOpen

  /** Ticks a set, starts the rest timer and moves on to the next set (or exercise). */
  function completeSet(setIndex: number) {
    const set = ex.sets[setIndex]
    const needsWeight = !weightOptional(ex)
    if (!(Number(set.reps) >= 1) || (needsWeight && set.weight === '')) {
      setAlert({
        title: 'Enter the set first',
        message: needsWeight ? 'Pick the weight and reps you did.' : 'Enter the reps you did.',
      })
      return
    }
    ;(document.activeElement as HTMLElement | null)?.blur() // closes the iOS keyboard
    const wasDone = set.done
    updateSets(index, (sets) =>
      sets.map((x, i) => {
        if (i === setIndex) return { ...x, done: true }
        // carry the numbers over to the next set if it is still empty
        if (i === setIndex + 1 && !x.done) return { ...x, weight: x.weight || set.weight, reps: x.reps || set.reps }
        return x
      }),
    )
    setEditing(null)
    if (!wasDone) {
      activeWorkout.update((w) => ({ ...w, restEndsAt: new Date(Date.now() + ex.restSec * 1000).toISOString() }))
    }

    // Last set of this exercise: go to the next exercise that isn't finished.
    if (ex.sets.every((x, i) => i === setIndex || x.done)) {
      const order = [...workout!.exercises.keys()].filter((i) => i !== index)
      const next = [...order.filter((i) => i > index), ...order.filter((i) => i < index)].find(
        (i) => !isExerciseDone(workout!.exercises[i]),
      )
      if (next !== undefined) setTimeout(() => activeWorkout.get()?.current === index && goTo(next), 600)
    }
  }

  function undoSet(setIndex: number) {
    updateSets(index, (sets) => sets.map((x, i) => (i === setIndex ? { ...x, done: false } : x)))
    setEditing({ ex: index, set: setIndex })
  }

  const setValue = (setIndex: number, field: 'weight' | 'reps', value: string) =>
    updateSets(index, (sets) =>
      sets.map((x, i) => (i === setIndex ? { ...x, [field]: cleanNumber(value, field === 'weight') } : x)),
    )

  const setNote = (note: string) =>
    update((w) => ({ ...w, exercises: w.exercises.map((e, i) => (i === index ? { ...e, note } : e)) }))

  function addSet() {
    updateSets(index, (sets) => {
      const last = sets.at(-1)
      return [...sets, { weight: last?.weight ?? '', reps: last?.reps ?? '', done: false }]
    })
  }

  function removeSet() {
    updateSets(index, (sets) => (sets.length > 1 && !sets.at(-1)!.done ? sets.slice(0, -1) : sets))
  }

  const goTo = (i: number) => activeWorkout.update((w) => ({ ...w, current: i }))
  const changeRest = (ms: number | null) =>
    activeWorkout.update((w) => ({
      ...w,
      restEndsAt: ms === null ? null : new Date(Math.max(Date.now(), Date.parse(w.restEndsAt ?? '')) + ms).toISOString(),
    }))

  async function finish() {
    const exercises = finishedSets(workout!)
    if (!exercises.length) {
      setError('Tick at least one set (the ✓ button) before finishing.')
      return
    }
    const setCount = exercises.reduce((n, e) => n + e.sets.length, 0)
    if (!confirm(`Finish workout and save ${setCount} ${setCount === 1 ? 'set' : 'sets'}?`)) return
    setSaving(true)
    setError(null)
    try {
      const result = await workoutsApi.finish({
        programId: workout!.programId,
        dayId: workout!.dayId,
        startedAt: workout!.startedAt,
        finishedAt: workout!.lastActivityAt,
        exercises,
      })
      activeWorkout.clear()
      setFinished(result)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  function discard() {
    if (!confirm('Discard this workout? Nothing will be saved.')) return
    activeWorkout.clear()
    navigate('/', { replace: true })
  }

  const best = ex.history.best
  const isLast = index === total - 1

  return (
    <div className="workout-page">
      <div className="wk-top">
        <button type="button" className="icon-btn" aria-label="Minimize workout" onClick={() => navigate('/')}>
          <ChevronLeftIcon />
        </button>
        <span className="wk-clock" aria-label="Workout time">
          {formatClock(now - Date.parse(workout.startedAt))}
        </span>
        <span className="wk-day truncate">{workout.dayName}</span>
        <button type="button" className="btn btn-light btn-sm" disabled={saving} onClick={finish}>
          {saving ? 'Saving…' : 'Finish'}
        </button>
      </div>

      {showRestored && (
        <div className="banner" role="status" style={{ marginTop: 8 }}>
          <RestoreIcon />
          <div className="grow">
            <strong>Workout restored</strong>
            <div className="muted small">Everything you logged is here.</div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss"
            onClick={() => {
              activeWorkout.dismissRestored()
              setShowRestored(false)
            }}
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <div className="wk-strip" role="tablist" aria-label="Exercises">
        {workout.exercises.map((e, i) => (
          <button
            key={`${e.exerciseId}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${i + 1}. ${e.name}${isExerciseDone(e) ? ' (done)' : ''}`}
            className={`wk-tile${i === index ? ' active' : ''}`}
            onClick={() => goTo(i)}
          >
            <span className="thumb">
              <ExerciseMedia src={e.imageUrl} alt="" />
            </span>
            {isExerciseDone(e) && (
              <span className="badge">
                <CheckIcon />
              </span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <p className="form-error" style={{ marginTop: 12 }}>
          {error}
        </p>
      )}

      <div className="wk-head">
        <div className="grow">
          <p className="label">
            Exercise {index + 1} of {total}
          </p>
          <h1 className="wk-title">{ex.name}</h1>
        </div>
        <button type="button" className="icon-btn lg" aria-label="How to do it" onClick={() => setHowTo(true)}>
          <InfoIcon />
        </button>
      </div>

      <button type="button" className="wk-media" onClick={() => setZoomed(true)} aria-label="Show animation full size">
        <ExerciseMedia src={ex.gifUrl} alt={`How to do ${ex.name}`} />
      </button>

      <div className="wk-chips">
        <div>
          <span className="label">Gear</span>
          <strong className="capitalize">{ex.equipment}</strong>
        </div>
        <div>
          <span className="label">Target</span>
          <strong>{ex.targetReps ? `${ex.targetReps} reps` : '—'}</strong>
        </div>
        <div>
          <span className="label">Best</span>
          <strong>{best ? `${formatNumber(best.weightKg)} kg × ${best.reps}` : 'None yet'}</strong>
        </div>
      </div>
      {ex.notes && (
        <p className="muted small" style={{ marginTop: 10 }}>
          Plan: {ex.notes}
        </p>
      )}

      <div className="sets" role="table" aria-label="Sets">
        <div className="sets-row head label" role="row">
          <span role="columnheader">#</span>
          <span role="columnheader">Kg</span>
          <span role="columnheader">Reps</span>
          <span role="columnheader">Prev</span>
          <span role="columnheader">
            <span className="sr-only">Done</span>
          </span>
        </div>
        {ex.sets.map((s, i) => {
          const prev = ex.history.last?.sets[i]
          const state = i === activeSet ? 'active' : s.done ? 'done' : 'upcoming'
          const edit = () => setEditing({ ex: index, set: i })
          return (
            <div key={i} className={`sets-row ${state}`} role="row">
              <span className="n">{i + 1}</span>
              {state === 'active' ? (
                <>
                  <input
                    inputMode="decimal"
                    placeholder={weightOptional(ex) ? '0' : '–'}
                    aria-label={`Set ${i + 1} weight in kg`}
                    value={s.weight}
                    onChange={(e) => setValue(i, 'weight', e.target.value)}
                  />
                  <input
                    inputMode="numeric"
                    placeholder="–"
                    aria-label={`Set ${i + 1} reps`}
                    value={s.reps}
                    onChange={(e) => setValue(i, 'reps', e.target.value)}
                  />
                </>
              ) : (
                <>
                  <button type="button" className="cell" aria-label={`Edit set ${i + 1} weight`} onClick={edit}>
                    {s.weight || '–'}
                  </button>
                  <button type="button" className="cell" aria-label={`Edit set ${i + 1} reps`} onClick={edit}>
                    {s.reps || '–'}
                  </button>
                </>
              )}
              <span className="prev">{prev ? `${formatNumber(prev.weightKg)}×${prev.reps}` : '–'}</span>
              {state === 'active' ? (
                <button
                  type="button"
                  className="set-check primary"
                  aria-label={`Complete set ${i + 1}`}
                  onClick={() => completeSet(i)}
                >
                  <CheckIcon />
                </button>
              ) : s.done ? (
                <button
                  type="button"
                  className="set-check on"
                  aria-label={`Set ${i + 1} done. Tap to undo`}
                  onClick={() => undoSet(i)}
                >
                  <CheckIcon />
                </button>
              ) : (
                <span />
              )}
            </div>
          )
        })}
      </div>

      <label className="note-field" style={{ display: 'block' }}>
        <span className="sr-only">Note for {ex.name}</span>
        <textarea
          className="input"
          rows={1}
          maxLength={500}
          placeholder="Note"
          value={ex.note ?? ''}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {ex.history.lastNote && (
        <p className="muted small last-note">
          Last time ({formatShortDate(ex.history.lastNote.date)}): {ex.history.lastNote.note}
        </p>
      )}

      <div className="wk-tools">
        <button type="button" className="btn btn-secondary btn-sm" onClick={addSet}>
          Add set
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={removeSet}
          disabled={ex.sets.length < 2 || ex.sets.at(-1)!.done}
        >
          Remove set
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={discard} style={{ marginLeft: 'auto' }}>
          Discard workout
        </button>
      </div>

      <div className="wk-nav">
        <button type="button" className="btn btn-secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>
          Previous
        </button>
        {isLast ? (
          <button type="button" className="btn btn-light" disabled={saving} onClick={finish}>
            Finish workout
          </button>
        ) : (
          <button type="button" className="btn btn-light" onClick={() => goTo(index + 1)}>
            Next exercise
          </button>
        )}
      </div>

      <div style={{ marginTop: 20 }}>
        <MediaCredit />
      </div>

      {restLeft !== null && (
        <div className={`rest-bar${restLeft < 0 ? ' over' : ''}`} role="timer" aria-label="Rest timer">
          <span className="count">
            {restLeft < 0 ? '−' : ''}
            {formatClock(Math.abs(restLeft) + (restLeft > 0 ? 999 : 0))}
          </span>
          <button type="button" className="plus" onClick={() => changeRest(REST_STEP_MS)}>
            +15 s
          </button>
          <button type="button" className="icon-btn lg" aria-label="Stop rest timer" onClick={() => changeRest(null)}>
            <CloseIcon />
          </button>
        </div>
      )}

      <AlertDialog alert={alert} onClose={() => setAlert(null)} />
      <Lightbox src={zoomed ? ex.gifUrl : null} alt={`How to do ${ex.name}`} onClose={() => setZoomed(false)} />
      <ExerciseModal exerciseId={howTo ? ex.exerciseId : null} notes={ex.notes} onClose={() => setHowTo(false)} />
    </div>
  )
}
