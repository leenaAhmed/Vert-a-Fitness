import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import type { Program } from '../types'
import { activeWorkout, startWorkout } from '../utils/activeWorkout'

/** Starts (or resumes) a workout for a program day and opens workout mode. */
export function useStartWorkout() {
  const navigate = useNavigate()
  const [startingDay, setStartingDay] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function start(program: Program, dayId: string) {
    const current = activeWorkout.get()
    if (current) {
      if (current.programId === program.id && current.dayId === dayId) {
        navigate('/workout')
        return
      }
      const day = program.days.find((d) => d.id === dayId)
      const ok = confirm(
        `You have a workout in progress (${current.dayName}). Discard it and start ${day?.name ?? 'this day'}?`,
      )
      if (!ok) return
    }
    setStartingDay(dayId)
    setError(null)
    try {
      await startWorkout(program, dayId)
      navigate('/workout')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setStartingDay(null)
    }
  }

  return { start, startingDay, error }
}
