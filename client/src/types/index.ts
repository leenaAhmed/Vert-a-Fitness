export type Gender = 'male' | 'female'
export type Goal = 'lose_weight' | 'build_muscle' | 'get_stronger' | 'stay_fit'

export interface User {
  id: string
  email: string
  name: string
  gender: Gender | null
  heightCm: number | null
  weightKg: number | null
  goal: Goal | null
  createdAt: string
  profileComplete: boolean
}

export interface ProfileInput {
  name: string
  gender: Gender
  heightCm: number
  weightKg: number
  goal: Goal
}

export interface WeightLog {
  weightKg: number
  loggedAt: string
}

export interface ExerciseSummary {
  id: string
  name: string
  bodyPart: string
  target: string
  equipment: string
  imageUrl: string
  gifUrl: string
}

export interface Exercise extends ExerciseSummary {
  secondaryMuscles: string[]
  steps: string[]
  attribution: string
}

export interface ExerciseFilters {
  bodyParts: string[]
  equipment: string[]
  targets: string[]
}

export interface ProgramExercise {
  id?: string
  exerciseId: string
  notes: string
  exercise: ExerciseSummary | null
}

export interface ProgramDay {
  id?: string
  name: string
  exercises: ProgramExercise[]
}

export interface Program {
  id: string
  name: string
  description: string
  goal: Goal | null
  templateId: string | null
  createdAt: string
  updatedAt: string
  days: ProgramDay[]
}

export interface ProgramTemplate {
  id: string
  goal: Goal
  name: string
  description: string
  days: ProgramDay[]
}

export interface ProgramInput {
  name: string
  description: string
  days: { name: string; exercises: { exerciseId: string; notes: string }[] }[]
}

export interface Workout {
  id: string
  programId: string | null
  programName: string
  dayName: string
  startedAt: string
  finishedAt: string
  exerciseIds: string[]
  durationMin: number
}

export interface PersonalRecord {
  exerciseId: string
  name: string
  weightKg: number
  reps: number
  previous: { weightKg: number; reps: number }
}

export interface FinishedWorkout extends Workout {
  setCount: number
  reps: number
  volumeKg: number
  kcal: number
  records: PersonalRecord[]
  muscles: { primary: string[]; secondary: string[] }
}

export interface Lift {
  exerciseId: string
  name: string
  workouts: number
  lastDate: string
}

export interface LiftLoad {
  exerciseId: string
  name: string
  sets: { weightKg: number; reps: number; performedAt: string }[]
}

export interface LoggedSet {
  weightKg: number
  reps: number
}

export interface ExerciseHistory {
  last: { date: string; sets: LoggedSet[] } | null
  best: { weightKg: number; reps: number; date: string } | null
  lastNote: { note: string; date: string } | null
}

export interface PersonalBest {
  exerciseId: string
  name: string
  imageUrl: string | null
  weightKg: number
  reps: number
  date: string
}

export interface Stats {
  body: {
    heightCm: number | null
    weightKg: number | null
    startWeightKg: number | null
    weightChangeKg: number | null
    bmi: number | null
    bmiCategory: string | null
    weightHistory: WeightLog[]
  }
  training: {
    totalWorkouts: number
    workoutsThisWeek: number
    totalMinutes: number
    totalExercises: number
    totalSets: number
    totalVolumeKg: number
    personalBests: PersonalBest[]
    streakWeeks: number
    workoutsPerWeek: { weekStart: string; count: number }[]
    bodyParts: { bodyPart: string; count: number }[]
    recent: {
      id: string
      programName: string
      dayName: string
      finishedAt: string
      durationMin: number
      exerciseCount: number
    }[]
  }
}
