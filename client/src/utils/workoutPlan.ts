export interface Plan {
  sets: number
  reps: number | null
  restSec: number
}

const DEFAULT_PLAN: Plan = { sets: 3, reps: null, restSec: 90 }

/**
 * Reads the sets/reps notes of a program exercise, e.g.
 * "4 sets × 8–10 reps, rest 90 s" → { sets: 4, reps: 8, restSec: 90 }.
 * Anything it can't read falls back to 3 sets and 90 s rest.
 */
export function parsePlan(notes: string): Plan {
  const text = notes.toLowerCase()
  // allows one word in between, e.g. "1 heavy set"
  const sets = text.match(/(\d+)\s*(?:[a-z-]+\s+)?(?:sets?|rounds?)\b/)
  const reps = text.match(/(?:×|x)\s*(\d+)(?:\s*[–-]\s*\d+)?\s*(?:reps?\b|$|,)/) ?? text.match(/(\d+)(?:\s*[–-]\s*\d+)?\s*reps?\b/)
  const rest = text.match(/rest\s*(\d+)(?:\s*[–-]\s*\d+)?\s*(s|sec|seconds?|m|min|minutes?)\b/)

  return {
    sets: sets ? clamp(Number(sets[1]), 1, 10) : DEFAULT_PLAN.sets,
    reps: reps ? clamp(Number(reps[1]), 1, 100) : DEFAULT_PLAN.reps,
    restSec: rest
      ? clamp(Number(rest[1]) * (rest[2].startsWith('m') ? 60 : 1), 10, 600)
      : DEFAULT_PLAN.restSec,
  }
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
