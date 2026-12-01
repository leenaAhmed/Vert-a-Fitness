import { api } from './client'
import type {
  Exercise,
  ExerciseFilters,
  ExerciseHistory,
  FinishedWorkout,
  Lift,
  LiftLoad,
  LoggedSet,
  ExerciseSummary,
  Goal,
  Program,
  ProgramInput,
  ProgramTemplate,
  ProfileInput,
  Stats,
  User,
  WeightLog,
  Workout,
} from '../types'

export const authApi = {
  me: () => api.get<User>('/auth/me'),
  login: (email: string, password: string) => api.post<User>('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post<User>('/auth/register', { name, email, password }),
  logout: () => api.post<void>('/auth/logout'),
}

export const profileApi = {
  update: (input: ProfileInput) => api.put<User>('/profile', input),
  weights: () => api.get<WeightLog[]>('/profile/weight'),
  logWeight: (weightKg: number) => api.post<User>('/profile/weight', { weightKg }),
}

export interface ExerciseQuery {
  q?: string
  bodyPart?: string
  equipment?: string
  target?: string
  limit?: number
  offset?: number
}

export const exercisesApi = {
  list: (query: ExerciseQuery) =>
    api.get<{ total: number; items: ExerciseSummary[]; attribution: string }>(
      '/exercises',
      { ...query },
    ),
  filters: () => api.get<ExerciseFilters>('/exercises/filters'),
  get: (id: string) => api.get<Exercise>(`/exercises/${encodeURIComponent(id)}`),
}

export const programsApi = {
  list: () => api.get<Program[]>('/programs'),
  get: (id: string) => api.get<Program>(`/programs/${id}`),
  create: (input: ProgramInput) => api.post<Program>('/programs', input),
  update: (id: string, input: ProgramInput) => api.put<Program>(`/programs/${id}`, input),
  remove: (id: string) => api.delete(`/programs/${id}`),
  templates: (goal?: Goal) => api.get<ProgramTemplate[]>('/programs/templates', { goal }),
  useTemplate: (templateId: string) => api.post<Program>(`/programs/from-template/${templateId}`),
}

export const workoutsApi = {
  list: (limit = 20) => api.get<Workout[]>('/workouts', { limit }),
  /** Finish times of workouts in a year (used for the gym-days grid). */
  days: (year: number) => api.get<string[]>('/workouts/days', { year }),
  history: (exerciseIds: string[]) =>
    api.get<Record<string, ExerciseHistory>>('/workouts/history', { exerciseIds: exerciseIds.join(',') }),
  finish: (input: {
    programId: string
    dayId: string
    startedAt: string
    finishedAt: string
    exercises: { exerciseId: string; sets: LoggedSet[]; note?: string }[]
  }) => api.post<FinishedWorkout>('/workouts', input),
}

export const statsApi = {
  get: () => api.get<Stats>('/stats'),
  lifts: () => api.get<Lift[]>('/stats/lifts'),
  load: (exerciseId: string, year: number) => api.get<LiftLoad>('/stats/load', { exerciseId, year }),
}
