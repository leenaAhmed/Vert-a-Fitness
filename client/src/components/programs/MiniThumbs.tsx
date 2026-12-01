import type { ProgramExercise } from '../../types'
import ExerciseMedia from '../exercises/ExerciseMedia'

/** Up to three exercise thumbnails and a "+n" count. */
export default function MiniThumbs({ exercises }: { exercises: ProgramExercise[] }) {
  const shown = exercises.filter((e) => e.exercise).slice(0, 3)
  const more = exercises.length - shown.length
  if (!shown.length) return <span />
  return (
    <span className="mini-thumbs" aria-hidden>
      {shown.map((e, i) => (
        <span key={e.id ?? i} className="thumb">
          <ExerciseMedia src={e.exercise!.imageUrl} alt="" />
        </span>
      ))}
      {more > 0 && <span className="more">+{more}</span>}
    </span>
  )
}
