import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useActiveWorkout } from '../../utils/activeWorkout'
import { formatClock } from '../../utils/format'
import { ArrowUpIcon } from '../icons'

/** Floating bar shown on every screen while a workout is in progress. */
export default function MiniWorkout() {
  const workout = useActiveWorkout()
  const { pathname } = useLocation()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!workout) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [workout])

  if (!workout || pathname === '/workout') return null

  const ex = workout.exercises[workout.current]
  const doneSets = ex ? ex.sets.filter((s) => s.done).length : 0
  const setNumber = ex ? Math.min(doneSets + 1, ex.sets.length) : 0

  return (
    <Link to="/workout" className="mini-workout" aria-label="Back to your workout">
      <span className="clock">{formatClock(now - Date.parse(workout.startedAt))}</span>
      <span className="divider" />
      <span className="grow">
        <strong className="truncate capitalize" style={{ display: 'block' }}>
          {ex?.name ?? workout.dayName}
        </strong>
        {ex && (
          <span className="muted small">
            Set {setNumber}/{ex.sets.length}
            {ex.targetReps ? ` · ${ex.targetReps} reps` : ''}
          </span>
        )}
      </span>
      <span className="go">
        <ArrowUpIcon />
      </span>
    </Link>
  )
}
