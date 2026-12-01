import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { programsApi } from '../api/endpoints'
import ExerciseModal from '../components/exercises/ExerciseModal'
import ExercisePicker from '../components/exercises/ExercisePicker'
import { FormError } from '../components/FormBits'
import { DownIcon, PlusIcon, TrashIcon, UpIcon } from '../components/icons'
import ExerciseRow from '../components/programs/ExerciseRow'
import Spinner from '../components/Spinner'
import type { ExerciseSummary, Program } from '../types'

interface DraftExercise {
  key: string
  exerciseId: string
  notes: string
  exercise: ExerciseSummary | null
}
interface DraftDay {
  key: string
  name: string
  exercises: DraftExercise[]
}

const newKey = () => crypto.randomUUID()
const DEFAULT_NOTES = '3 sets × 10 reps, rest 60 s'

function toDraft(program: Program): DraftDay[] {
  return program.days.map((d) => ({
    key: newKey(),
    name: d.name,
    exercises: d.exercises.map((e) => ({ key: newKey(), exerciseId: e.exerciseId, notes: e.notes, exercise: e.exercise })),
  }))
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list
  const copy = [...list]
  const [item] = copy.splice(from, 1)
  copy.splice(to, 0, item)
  return copy
}

export default function ProgramEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = !id

  const [loaded, setLoaded] = useState(isNew)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [days, setDays] = useState<DraftDay[]>(() => [{ key: newKey(), name: 'Day 1', exercises: [] }])
  const [pickerDay, setPickerDay] = useState<string | null>(null)
  const [preview, setPreview] = useState<DraftExercise | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    programsApi
      .get(id)
      .then((p) => {
        setName(p.name)
        setDescription(p.description)
        setDays(toDraft(p))
        setLoaded(true)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [id])

  const updateDay = (key: string, fn: (d: DraftDay) => DraftDay) =>
    setDays((ds) => ds.map((d) => (d.key === key ? fn(d) : d)))

  const updateExercise = (dayKey: string, exKey: string, notes: string) =>
    updateDay(dayKey, (d) => ({
      ...d,
      exercises: d.exercises.map((e) => (e.key === exKey ? { ...e, notes } : e)),
    }))

  function addExercise(dayKey: string, exercise: ExerciseSummary) {
    updateDay(dayKey, (d) => ({
      ...d,
      exercises: [...d.exercises, { key: newKey(), exerciseId: exercise.id, notes: DEFAULT_NOTES, exercise }],
    }))
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const input = {
      name,
      description,
      days: days.map((d) => ({
        name: d.name,
        exercises: d.exercises.map((x) => ({ exerciseId: x.exerciseId, notes: x.notes })),
      })),
    }
    try {
      const program = id ? await programsApi.update(id, input) : await programsApi.create(input)
      navigate(`/programs/${program.id}`, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setSaving(false)
    }
  }

  if (!loaded) return error ? <p className="form-error">{error}</p> : <Spinner />

  const pickerDayName = days.find((d) => d.key === pickerDay)?.name ?? ''

  return (
    <form className="stack" onSubmit={save}>
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <Link to={id ? `/programs/${id}` : '/'} className="small">
            ← {id ? 'Back to program' : 'Training'}
          </Link>
          <h2 style={{ marginTop: 4 }}>{isNew ? 'Create program' : 'Edit program'}</h2>
        </div>
        <button className="btn" disabled={saving}>
          {saving ? 'Saving…' : 'Save program'}
        </button>
      </div>

      <FormError message={error} />

      <div className="card stack">
        <label className="field">
          <span>Program name</span>
          <input
            className="input"
            required
            maxLength={80}
            placeholder="e.g. Upper / Lower split"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Description (optional)</span>
          <textarea
            className="input"
            maxLength={500}
            placeholder="How often to train, how to progress…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
      </div>

      {days.map((day, dayIndex) => (
        <div key={day.key} className="card day">
          <div className="day-head">
            <input
              className="input grow"
              style={{ fontWeight: 600, maxWidth: 420 }}
              required
              maxLength={80}
              aria-label={`Day ${dayIndex + 1} name`}
              value={day.name}
              onChange={(e) => updateDay(day.key, (d) => ({ ...d, name: e.target.value }))}
            />
            <div className="row" style={{ gap: 4 }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="Move day up"
                disabled={dayIndex === 0}
                onClick={() => setDays((ds) => move(ds, dayIndex, dayIndex - 1))}
              >
                <UpIcon />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Move day down"
                disabled={dayIndex === days.length - 1}
                onClick={() => setDays((ds) => move(ds, dayIndex, dayIndex + 1))}
              >
                <DownIcon />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Delete day"
                disabled={days.length === 1}
                onClick={() =>
                  (day.exercises.length === 0 || confirm(`Delete "${day.name}" and its exercises?`)) &&
                  setDays((ds) => ds.filter((d) => d.key !== day.key))
                }
              >
                <TrashIcon />
              </button>
            </div>
          </div>

          {day.exercises.map((item, i) => (
            <ExerciseRow
              key={item.key}
              item={item}
              position={i + 1}
              editing
              onOpen={() => setPreview(item)}
              notes={
                <input
                  className="input"
                  maxLength={200}
                  placeholder="Sets and reps, e.g. 4 sets × 8 reps, rest 90 s"
                  aria-label={`Sets and reps for ${item.exercise?.name ?? 'exercise'}`}
                  value={item.notes}
                  onChange={(e) => updateExercise(day.key, item.key, e.target.value)}
                />
              }
              actions={
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Move up"
                    disabled={i === 0}
                    onClick={() => updateDay(day.key, (d) => ({ ...d, exercises: move(d.exercises, i, i - 1) }))}
                  >
                    <UpIcon />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Move down"
                    disabled={i === day.exercises.length - 1}
                    onClick={() => updateDay(day.key, (d) => ({ ...d, exercises: move(d.exercises, i, i + 1) }))}
                  >
                    <DownIcon />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove exercise"
                    onClick={() =>
                      updateDay(day.key, (d) => ({ ...d, exercises: d.exercises.filter((x) => x.key !== item.key) }))
                    }
                  >
                    <TrashIcon />
                  </button>
                </>
              }
            />
          ))}

          <button type="button" className="btn btn-secondary" onClick={() => setPickerDay(day.key)}>
            <PlusIcon width={18} height={18} /> Add exercises
          </button>
        </div>
      ))}

      {days.length < 7 && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setDays((ds) => [...ds, { key: newKey(), name: `Day ${ds.length + 1}`, exercises: [] }])}
        >
          <PlusIcon width={18} height={18} /> Add day
        </button>
      )}

      <ExercisePicker
        open={pickerDay !== null}
        title={`Add exercises to ${pickerDayName}`}
        onClose={() => setPickerDay(null)}
        onPick={(exercise) => pickerDay && addExercise(pickerDay, exercise)}
      />
      <ExerciseModal exerciseId={preview?.exerciseId ?? null} notes={preview?.notes} onClose={() => setPreview(null)} />
    </form>
  )
}
