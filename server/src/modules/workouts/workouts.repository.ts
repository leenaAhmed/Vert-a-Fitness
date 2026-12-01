import { randomUUID } from 'node:crypto'
import type { InStatement, Row } from '@libsql/client'
import { all, db } from '../../lib/db.js'

export interface SetInput {
  weightKg: number
  reps: number
}

export interface Workout {
  id: string
  programId: string | null
  programName: string
  dayName: string
  startedAt: string
  finishedAt: string
  exerciseIds: string[]
}

export interface WorkoutSet {
  workoutId: string
  exerciseId: string
  position: number
  weightKg: number
  reps: number
  performedAt: string
}

const toWorkout = (r: Row): Workout => ({
  id: String(r.id),
  programId: (r.program_id as string | null) ?? null,
  programName: String(r.program_name),
  dayName: String(r.day_name),
  startedAt: String(r.started_at),
  finishedAt: String(r.finished_at),
  exerciseIds: JSON.parse(String(r.exercise_ids)) as string[],
})

const toSet = (r: Row): WorkoutSet => ({
  workoutId: String(r.workout_id),
  exerciseId: String(r.exercise_id),
  position: Number(r.position),
  weightKg: Number(r.weight_kg),
  reps: Number(r.reps),
  performedAt: String(r.performed_at),
})

/** Saves the workout and all of its sets in one transaction. */
export async function recordWorkout(
  userId: string,
  w: Omit<Workout, 'id' | 'exerciseIds'>,
  exercises: { exerciseId: string; sets: SetInput[]; note?: string }[],
) {
  const id = randomUUID()
  const exerciseIds = exercises.map((e) => e.exerciseId)
  const stmts: InStatement[] = [
    {
      sql: `INSERT INTO workouts
              (id, user_id, program_id, program_name, day_name, started_at, finished_at, exercise_ids)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, userId, w.programId, w.programName, w.dayName, w.startedAt, w.finishedAt, JSON.stringify(exerciseIds)],
    },
    ...exercises.flatMap((e) =>
      e.sets.map((s, i) => ({
        sql: `INSERT INTO workout_sets (workout_id, user_id, exercise_id, position, weight_kg, reps, performed_at)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [id, userId, e.exerciseId, i + 1, s.weightKg, s.reps, w.finishedAt],
      })),
    ),
    ...exercises
      .filter((e) => e.note)
      .map((e) => ({
        sql: 'INSERT INTO workout_notes (workout_id, user_id, exercise_id, note, created_at) VALUES (?, ?, ?, ?, ?)',
        args: [id, userId, e.exerciseId, e.note!, w.finishedAt],
      })),
  ]
  await db.batch(stmts, 'write')
  return { id, ...w, exerciseIds }
}

/** Most recent first. Omit limit to get all of them. */
export const listWorkouts = (userId: string, limit = -1) =>
  all(
    {
      sql: 'SELECT * FROM workouts WHERE user_id = ? ORDER BY finished_at DESC LIMIT ?',
      args: [userId, limit],
    },
    toWorkout,
  )

/** All of the user's sets, optionally only for some exercises. Oldest first. */
export function listSets(userId: string, exerciseIds?: string[]) {
  if (exerciseIds && exerciseIds.length === 0) return Promise.resolve([])
  const filter = exerciseIds ? `AND exercise_id IN (${exerciseIds.map(() => '?').join(', ')})` : ''
  return all(
    {
      sql: `SELECT * FROM workout_sets WHERE user_id = ? ${filter} ORDER BY performed_at, position`,
      args: [userId, ...(exerciseIds ?? [])],
    },
    toSet,
  )
}

/** The most recent note per exercise. */
export async function lastNotes(userId: string, exerciseIds: string[]) {
  const notes = new Map<string, { note: string; date: string }>()
  if (!exerciseIds.length) return notes
  const rows = await all(
    {
      sql: `SELECT exercise_id, note, created_at FROM workout_notes
            WHERE user_id = ? AND exercise_id IN (${exerciseIds.map(() => '?').join(', ')})
            ORDER BY created_at DESC`,
      args: [userId, ...exerciseIds],
    },
    (r) => ({ exerciseId: String(r.exercise_id), note: String(r.note), date: String(r.created_at) }),
  )
  for (const r of rows) if (!notes.has(r.exerciseId)) notes.set(r.exerciseId, { note: r.note, date: r.date })
  return notes
}

/** The heaviest set (ties: most reps), or null. */
export function bestSet<T extends { weightKg: number; reps: number }>(sets: T[]): T | null {
  let best: T | null = null
  for (const s of sets) {
    if (!best || s.weightKg > best.weightKg || (s.weightKg === best.weightKg && s.reps > best.reps)) best = s
  }
  return best
}

export const durationMinutes = (w: Pick<Workout, 'startedAt' | 'finishedAt'>) =>
  Math.max(0, Math.round((Date.parse(w.finishedAt) - Date.parse(w.startedAt)) / 60000))
