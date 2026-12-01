import { Router } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../../lib/http.js'
import { currentUserId, requireAuth } from '../../middleware/auth.js'
import { getExercise } from '../exercises/exercises.data.js'
import { findUserById, listWeightLogs } from '../users/users.repository.js'
import { bestSet, durationMinutes, listSets, listWorkouts } from '../workouts/workouts.repository.js'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKS_SHOWN = 8

/** Monday 00:00 UTC of the week containing `ms`. */
function weekStart(ms: number) {
  const d = new Date(ms)
  const midnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  const daysSinceMonday = (d.getUTCDay() + 6) % 7
  return midnight - daysSinceMonday * DAY_MS
}

function bmiCategory(bmi: number) {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Healthy weight'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

const round1 = (n: number) => Math.round(n * 10) / 10

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  const userId = currentUserId(req)
  const [user, weights, workouts, sets] = await Promise.all([
    findUserById(userId),
    listWeightLogs(userId),
    listWorkouts(userId),
    listSets(userId),
  ])
  if (!user) throw new HttpError(401, 'Please sign in')

  // Body
  const bmi =
    user.weightKg && user.heightCm ? round1(user.weightKg / (user.heightCm / 100) ** 2) : null
  const startWeightKg = weights[0]?.weightKg ?? user.weightKg

  // Workouts per week, oldest first
  const thisWeek = weekStart(Date.now())
  const perWeek = new Map<number, number>()
  for (const w of workouts) {
    const week = weekStart(Date.parse(w.finishedAt))
    perWeek.set(week, (perWeek.get(week) ?? 0) + 1)
  }
  const workoutsPerWeek = Array.from({ length: WEEKS_SHOWN }, (_, i) => {
    const week = thisWeek - (WEEKS_SHOWN - 1 - i) * 7 * DAY_MS
    return { weekStart: new Date(week).toISOString().slice(0, 10), count: perWeek.get(week) ?? 0 }
  })

  // Consecutive weeks with at least one workout. The current week only breaks
  // the streak once it is over, so start from last week if this one is empty.
  let streakWeeks = 0
  let week = perWeek.has(thisWeek) ? thisWeek : thisWeek - 7 * DAY_MS
  while (perWeek.has(week)) {
    streakWeeks++
    week -= 7 * DAY_MS
  }

  // Which body parts were trained, by completed exercises
  const bodyParts = new Map<string, number>()
  for (const w of workouts) {
    for (const id of w.exerciseIds) {
      const part = getExercise(id)?.bodyPart
      if (part) bodyParts.set(part, (bodyParts.get(part) ?? 0) + 1)
    }
  }

  // Strength: volume (kg × reps) and the best set per exercise
  const totalVolumeKg = Math.round(sets.reduce((sum, s) => sum + s.weightKg * s.reps, 0))
  const byExercise = new Map<string, typeof sets>()
  for (const s of sets) byExercise.set(s.exerciseId, [...(byExercise.get(s.exerciseId) ?? []), s])
  const personalBests = [...byExercise]
    .map(([exerciseId, list]) => {
      const best = bestSet(list)!
      const exercise = getExercise(exerciseId)
      return {
        exerciseId,
        name: exercise?.name ?? exerciseId,
        imageUrl: exercise?.imageUrl ?? null,
        weightKg: best.weightKg,
        reps: best.reps,
        date: best.performedAt,
      }
    })
    .filter((pb) => pb.weightKg > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8)

  res.json({
    body: {
      heightCm: user.heightCm,
      weightKg: user.weightKg,
      startWeightKg,
      weightChangeKg:
        user.weightKg !== null && startWeightKg !== null
          ? round1(user.weightKg - startWeightKg)
          : null,
      bmi,
      bmiCategory: bmi === null ? null : bmiCategory(bmi),
      weightHistory: weights.slice(-60),
    },
    training: {
      totalWorkouts: workouts.length,
      workoutsThisWeek: perWeek.get(thisWeek) ?? 0,
      totalMinutes: workouts.reduce((sum, w) => sum + durationMinutes(w), 0),
      totalExercises: workouts.reduce((sum, w) => sum + w.exerciseIds.length, 0),
      totalSets: sets.length,
      totalVolumeKg,
      personalBests,
      streakWeeks,
      workoutsPerWeek,
      bodyParts: [...bodyParts]
        .map(([bodyPart, count]) => ({ bodyPart, count }))
        .sort((a, b) => b.count - a.count),
      recent: workouts.slice(0, 5).map((w) => ({
        id: w.id,
        programName: w.programName,
        dayName: w.dayName,
        finishedAt: w.finishedAt,
        durationMin: durationMinutes(w),
        exerciseCount: w.exerciseIds.length,
      })),
    },
  })
})

/** Exercises the user has logged with a weight, most frequent first (for "load across the year"). */
router.get('/lifts', async (req, res) => {
  const sets = (await listSets(currentUserId(req))).filter((s) => s.weightKg > 0)
  const byExercise = new Map<string, { workouts: Set<string>; lastDate: string }>()
  for (const s of sets) {
    const entry = byExercise.get(s.exerciseId) ?? { workouts: new Set(), lastDate: s.performedAt }
    entry.workouts.add(s.workoutId)
    if (s.performedAt > entry.lastDate) entry.lastDate = s.performedAt
    byExercise.set(s.exerciseId, entry)
  }
  res.json(
    [...byExercise]
      .map(([exerciseId, e]) => ({
        exerciseId,
        name: getExercise(exerciseId)?.name ?? exerciseId,
        workouts: e.workouts.size,
        lastDate: e.lastDate,
      }))
      .sort((a, b) => b.workouts - a.workouts || b.lastDate.localeCompare(a.lastDate)),
  )
})

/** One exercise's sets in a year (±1 day for time zones); the client groups them by month. */
router.get('/load', async (req, res) => {
  const { exerciseId, year } = parse(
    z.object({ exerciseId: z.string().max(20), year: z.coerce.number().int().min(2000).max(2100) }),
    req.query,
  )
  const from = new Date(Date.UTC(year, 0, 1) - 86_400_000).toISOString()
  const to = new Date(Date.UTC(year + 1, 0, 1) + 86_400_000).toISOString()
  const sets = await listSets(currentUserId(req), [exerciseId])
  res.json({
    exerciseId,
    name: getExercise(exerciseId)?.name ?? exerciseId,
    sets: sets
      .filter((s) => s.performedAt >= from && s.performedAt < to && s.weightKg > 0)
      .map((s) => ({ weightKg: s.weightKg, reps: s.reps, performedAt: s.performedAt })),
  })
})

export default router
