import { useState, type ReactNode } from 'react'
import { exercisesApi } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import Modal, { Lightbox } from '../Modal'
import Spinner from '../Spinner'
import ExerciseMedia from './ExerciseMedia'
import MediaCredit from './MediaCredit'

interface Props {
  exerciseId: string | null
  onClose: () => void
  /** Extra content shown above the instructions, e.g. sets/reps notes. */
  notes?: string
  footer?: ReactNode
}

/** Shows how to do an exercise: the animation (tap for full size), muscles and steps. */
export default function ExerciseModal({ exerciseId, onClose, notes, footer }: Props) {
  const { data: exercise, error } = useApi(
    () => (exerciseId ? exercisesApi.get(exerciseId) : Promise.resolve(undefined)),
    [exerciseId],
  )
  const [zoomed, setZoomed] = useState(false)
  const current = exercise && exercise.id === exerciseId ? exercise : undefined

  return (
    <Modal open={Boolean(exerciseId)} onClose={onClose} title={current?.name ?? 'Exercise'} footer={footer}>
      {error && <p className="form-error">{error}</p>}
      {!current && !error && <Spinner />}
      {current && (
        <div className="exercise-detail">
          <div className="stack-sm">
            <button
              type="button"
              className="media-button"
              onClick={() => setZoomed(true)}
              aria-label="Show animation full size"
            >
              <div className="thumb">
                <ExerciseMedia src={current.gifUrl} alt={`How to do ${current.name}`} />
              </div>
            </button>
            <p className="muted small">Tap the animation to see it full size.</p>
            <MediaCredit />
          </div>
          <div className="stack">
            <div className="tags">
              <span className="tag tag-accent">{current.target}</span>
              <span className="tag">{current.bodyPart}</span>
              <span className="tag">{current.equipment}</span>
            </div>
            {notes && (
              <p>
                <strong>Plan: </strong>
                {notes}
              </p>
            )}
            {current.secondaryMuscles.length > 0 && (
              <p className="small muted">
                Also works: <span className="capitalize">{current.secondaryMuscles.join(', ')}</span>
              </p>
            )}
            <div className="stack-sm">
              <h4>How to do it</h4>
              <ol className="steps-list">
                {current.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
          <Lightbox
            src={zoomed ? current.gifUrl : null}
            alt={`How to do ${current.name}`}
            onClose={() => setZoomed(false)}
          />
        </div>
      )}
    </Modal>
  )
}
