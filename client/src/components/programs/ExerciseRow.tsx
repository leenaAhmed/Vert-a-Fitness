import type { ReactNode } from 'react'
import type { ProgramExercise } from '../../types'
import ExerciseMedia from '../exercises/ExerciseMedia'

interface Props {
  item: ProgramExercise
  position: number
  onOpen: () => void
  /** Replaces the notes text, e.g. with an input in the editor. */
  notes?: ReactNode
  actions?: ReactNode
  editing?: boolean
}

export default function ExerciseRow({ item, position, onOpen, notes, actions, editing }: Props) {
  const ex = item.exercise
  return (
    <div className={`ex-row${editing ? ' editing' : ''}`}>
      <span className="position">{position}</span>
      <button type="button" className="thumb" onClick={onOpen} aria-label={`How to do ${ex?.name ?? 'this exercise'}`}>
        {ex && <ExerciseMedia src={ex.imageUrl} alt="" />}
      </button>
      <div className="grow stack-sm" style={{ gap: 4 }}>
        <div className="name">{ex?.name ?? 'Unknown exercise'}</div>
        {notes ?? (item.notes && <div className="notes">{item.notes}</div>)}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}
