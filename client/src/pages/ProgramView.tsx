import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { programsApi } from '../api/endpoints'
import ExerciseModal from '../components/exercises/ExerciseModal'
import MediaCredit from '../components/exercises/MediaCredit'
import ExerciseRow from '../components/programs/ExerciseRow'
import Spinner from '../components/Spinner'
import { useApi } from '../hooks/useApi'
import { useStartWorkout } from '../hooks/useStartWorkout'
import type { ProgramExercise } from '../types'
import { goalLabel } from '../utils/format'

export default function ProgramView() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data: program, error } = useApi(() => programsApi.get(id), [id])
  const [open, setOpen] = useState<ProgramExercise | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const { start, startingDay, error: startError } = useStartWorkout()

  async function remove() {
    if (!program || !confirm(`Delete "${program.name}"? This cannot be undone.`)) return
    try {
      await programsApi.remove(program.id)
      navigate('/', { replace: true })
    } catch (err) {
      setDeleteError(errorMessage(err))
    }
  }

  if (error) return <p className="form-error">{error}</p>
  if (!program) return <Spinner />

  return (
    <section className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <Link to="/" className="small">
            ← Training
          </Link>
          <h2 style={{ marginTop: 4 }}>{program.name}</h2>
          {program.description && <p>{program.description}</p>}
        </div>
        <div className="row">
          {program.goal && <span className="tag tag-accent">{goalLabel(program.goal)}</span>}
          <Link to={`/programs/${program.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={remove}>
            Delete
          </button>
        </div>
      </div>
      {(deleteError || startError) && <p className="form-error">{deleteError ?? startError}</p>}

      {program.days.map((day) => (
        <div key={day.id} className="card day">
          <div className="day-head">
            <div>
              <h3>{day.name}</h3>
              <p className="muted small">{day.exercises.length} exercises</p>
            </div>
            {day.exercises.length > 0 && (
              <button
                type="button"
                className="btn"
                disabled={startingDay !== null}
                onClick={() => start(program, day.id!)}
              >
                {startingDay === day.id ? 'Starting…' : 'Start workout'}
              </button>
            )}
          </div>
          {day.exercises.length === 0 && <p className="muted small">No exercises yet. Edit the program to add some.</p>}
          {day.exercises.map((item, i) => (
            <ExerciseRow key={item.id} item={item} position={i + 1} onOpen={() => setOpen(item)} />
          ))}
        </div>
      ))}

      <MediaCredit />
      <ExerciseModal exerciseId={open?.exerciseId ?? null} notes={open?.notes} onClose={() => setOpen(null)} />
    </section>
  )
}
