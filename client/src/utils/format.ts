import type { Gender, Goal } from '../types'

export const GOALS: { value: Goal; label: string; description: string }[] = [
  { value: 'lose_weight', label: 'Lose weight', description: 'Burn fat with circuits and cardio' },
  { value: 'build_muscle', label: 'Build muscle', description: 'Grow size with focused sessions' },
  { value: 'get_stronger', label: 'Get stronger', description: 'Lift heavier on the big lifts' },
  { value: 'stay_fit', label: 'Stay fit', description: 'Keep healthy and active' },
]

export const GENDERS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

export const goalLabel = (goal: Goal | null | undefined) =>
  GOALS.find((g) => g.value === goal)?.label ?? '—'

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

export const formatNumber = (n: number, digits = 1) =>
  n.toLocaleString(undefined, { maximumFractionDigits: digits })

export function formatDuration(totalMinutes: number) {
  if (totalMinutes < 60) return `${totalMinutes} min`
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

/** "2026-11-19" for a timestamp, in the user's own time zone. */
export function localDayKey(dateOrIso: string | Date) {
  const d = typeof dateOrIso === 'string' ? new Date(dateOrIso) : dateOrIso
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function formatClock(ms: number) {
  const s = Math.floor(ms / 1000)
  const hh = Math.floor(s / 3600)
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return hh ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`
}
