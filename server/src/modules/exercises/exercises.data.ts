import { readFileSync } from 'node:fs'
import { env } from '../../config/env.js'

interface RawExercise {
  id: string
  name: string
  bodyPart: string
  target: string
  equipment: string
  secondaryMuscles: string[]
  steps: string[]
  image: string
  gif: string
}

export interface Exercise {
  id: string
  name: string
  bodyPart: string
  target: string
  equipment: string
  secondaryMuscles: string[]
  steps: string[]
  imageUrl: string
  gifUrl: string
}

/** The fields shown in lists and inside programs. */
export type ExerciseSummary = Omit<Exercise, 'steps' | 'secondaryMuscles'>

const raw: RawExercise[] = JSON.parse(
  readFileSync(new URL('../../../data/exercises.json', import.meta.url), 'utf8'),
)

const media = (path: string) => new URL(path, env.exerciseMediaBaseUrl).toString()

export const exercises: Exercise[] = raw.map(({ image, gif, ...rest }) => ({
  ...rest,
  imageUrl: media(image),
  gifUrl: media(gif),
}))

const byId = new Map(exercises.map((e) => [e.id, e]))

export const getExercise = (id: string) => byId.get(id) ?? null

export function toSummary(e: Exercise): ExerciseSummary {
  const { steps: _steps, secondaryMuscles: _secondary, ...summary } = e
  return summary
}

const distinct = (key: 'bodyPart' | 'equipment' | 'target') =>
  [...new Set(exercises.map((e) => e[key]))].sort()

export const filterOptions = {
  bodyParts: distinct('bodyPart'),
  equipment: distinct('equipment'),
  targets: distinct('target'),
}

export const MEDIA_ATTRIBUTION = '© Gym visual — https://gymvisual.com/'
