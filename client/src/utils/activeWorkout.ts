import { useSyncExternalStore } from 'react'
import { workoutsApi } from '../api/endpoints'
import type { ExerciseHistory, Program } from '../types'
import { parsePlan } from './workoutPlan'

export interface SetEntry {
  weight: string // kept as text while editing
  reps: string
  done: boolean
}

export interface ActiveExercise {
  exerciseId: string
  name: string
  imageUrl: string
  gifUrl: string
  equipment: string
  notes: string
  targetReps: number | null
  restSec: number
  sets: SetEntry[]
  /** Free-text note for this exercise in this workout. */
  note: string
  history: ExerciseHistory
}

export interface ActiveWorkout {
  programId: string
  dayId: string
  programName: string
  dayName: string
  startedAt: string
  lastActivityAt: string
  current: number
  exercises: ActiveExercise[]
  restEndsAt: string | null
}

/*
 * The workout in progress lives on the device (localStorage) so it survives
 * closing the app; it is sent to the server when the user taps Finish.
 * Storage can be unavailable (private mode, blocked site data), so every
 * access is guarded and the app still works for the current visit.
 */
const KEY = 'vertea.activeWorkout'

function read(): ActiveWorkout | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ActiveWorkout) : null
  } catch {
    return null
  }
}

let state: ActiveWorkout | null = read()
/** True when this visit started with a workout already in progress. */
let restored = state !== null
const listeners = new Set<() => void>()

function emit() {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state))
    else localStorage.removeItem(KEY)
  } catch {
    // ignore; the workout still works until the page is closed
  }
  listeners.forEach((l) => l())
}

export const activeWorkout = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  update(fn: (w: ActiveWorkout) => ActiveWorkout) {
    if (!state) return
    state = fn(state)
    emit()
  },
  clear() {
    state = null
    restored = false
    emit()
  },
  wasRestored: () => restored,
  dismissRestored() {
    restored = false
  },
}

export function useActiveWorkout() {
  return useSyncExternalStore(activeWorkout.subscribe, activeWorkout.get)
}

/** Builds a new workout from a program day, prefilled from the user's history. */
export async function startWorkout(program: Program, dayId: string) {
  const day = program.days.find((d) => d.id === dayId)
  if (!day) throw new Error('This workout day no longer exists')
  const items = day.exercises.filter((e) => e.exercise)
  const history = await workoutsApi.history([...new Set(items.map((e) => e.exerciseId))])
  const now = new Date().toISOString()

  state = {
    programId: program.id,
    dayId,
    programName: program.name,
    dayName: day.name,
    startedAt: now,
    lastActivityAt: now,
    current: 0,
    restEndsAt: null,
    exercises: items.map((item) => {
      const plan = parsePlan(item.notes)
      const h = history[item.exerciseId] ?? { last: null, best: null, lastNote: null }
      const count = Math.max(plan.sets, h.last?.sets.length ?? 0)
      return {
        exerciseId: item.exerciseId,
        name: item.exercise!.name,
        imageUrl: item.exercise!.imageUrl,
        gifUrl: item.exercise!.gifUrl,
        equipment: item.exercise!.equipment,
        notes: item.notes,
        targetReps: plan.reps,
        restSec: plan.restSec,
        history: h,
        note: '',
        sets: Array.from({ length: count }, (_, i) => {
          const prev = h.last?.sets[i] ?? h.last?.sets.at(-1)
          return {
            weight: prev ? String(prev.weightKg) : '',
            reps: prev ? String(prev.reps) : plan.reps ? String(plan.reps) : '',
            done: false,
          }
        }),
      }
    }),
  }
  restored = false
  emit()
}

/** Bodyweight exercises may be logged without a weight. */
export const weightOptional = (e: ActiveExercise) => e.equipment === 'body weight'

export function finishedSets(w: ActiveWorkout) {
  return w.exercises
    .map((e) => ({
      exerciseId: e.exerciseId,
      sets: e.sets
        .filter((s) => s.done && Number(s.reps) >= 1)
        .map((s) => ({ weightKg: Number(s.weight) || 0, reps: Math.round(Number(s.reps)) })),
      note: (e.note ?? '').trim() || undefined,
    }))
    .filter((e) => e.sets.length)
}
