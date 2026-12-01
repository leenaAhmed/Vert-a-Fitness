import { randomUUID } from 'node:crypto'
import type { InStatement } from '@libsql/client'
import { all, db, first, now } from '../../lib/db.js'
import { getExercise, toSummary } from '../exercises/exercises.data.js'
import type { Goal } from '../users/users.repository.js'

export interface ProgramInput {
  name: string
  description: string
  goal?: Goal | null
  templateId?: string | null
  days: { name: string; exercises: { exerciseId: string; notes: string }[] }[]
}

function insertDays(programId: string, days: ProgramInput['days']): InStatement[] {
  return days.flatMap((day, dayIndex) => {
    const dayId = randomUUID()
    return [
      {
        sql: 'INSERT INTO program_days (id, program_id, position, name) VALUES (?, ?, ?, ?)',
        args: [dayId, programId, dayIndex, day.name],
      },
      ...day.exercises.map((e, i) => ({
        sql: `INSERT INTO program_exercises (id, day_id, position, exercise_id, notes)
              VALUES (?, ?, ?, ?, ?)`,
        args: [randomUUID(), dayId, i, e.exerciseId, e.notes],
      })),
    ]
  })
}

function deleteDays(programId: string): InStatement[] {
  return [
    {
      sql: `DELETE FROM program_exercises
            WHERE day_id IN (SELECT id FROM program_days WHERE program_id = ?)`,
      args: [programId],
    },
    { sql: 'DELETE FROM program_days WHERE program_id = ?', args: [programId] },
  ]
}

export async function listPrograms(userId: string) {
  return all(
    {
      sql: `SELECT p.id, p.name, p.description, p.goal, p.template_id, p.updated_at,
              (SELECT COUNT(*) FROM program_days d WHERE d.program_id = p.id) AS day_count,
              (SELECT COUNT(*) FROM program_exercises e
                 JOIN program_days d ON d.id = e.day_id WHERE d.program_id = p.id) AS exercise_count
            FROM programs p WHERE p.user_id = ? ORDER BY p.updated_at DESC`,
      args: [userId],
    },
    (r) => ({
      id: String(r.id),
      name: String(r.name),
      description: String(r.description),
      goal: (r.goal as Goal | null) ?? null,
      templateId: (r.template_id as string | null) ?? null,
      updatedAt: String(r.updated_at),
      dayCount: Number(r.day_count),
      exerciseCount: Number(r.exercise_count),
    }),
  )
}

export async function getProgram(userId: string, id: string) {
  const program = await first(
    { sql: 'SELECT * FROM programs WHERE id = ? AND user_id = ?', args: [id, userId] },
    (r) => ({
      id: String(r.id),
      name: String(r.name),
      description: String(r.description),
      goal: (r.goal as Goal | null) ?? null,
      templateId: (r.template_id as string | null) ?? null,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }),
  )
  if (!program) return null

  const [days, items] = await Promise.all([
    all(
      {
        sql: 'SELECT id, name FROM program_days WHERE program_id = ? ORDER BY position',
        args: [id],
      },
      (r) => ({ id: String(r.id), name: String(r.name) }),
    ),
    all(
      {
        sql: `SELECT e.id, e.day_id, e.exercise_id, e.notes FROM program_exercises e
              JOIN program_days d ON d.id = e.day_id
              WHERE d.program_id = ? ORDER BY e.position`,
        args: [id],
      },
      (r) => ({
        id: String(r.id),
        dayId: String(r.day_id),
        exerciseId: String(r.exercise_id),
        notes: String(r.notes),
      }),
    ),
  ])

  return {
    ...program,
    days: days.map((day) => ({
      ...day,
      exercises: items
        .filter((item) => item.dayId === day.id)
        .map(({ dayId: _dayId, ...item }) => {
          const exercise = getExercise(item.exerciseId)
          return { ...item, exercise: exercise ? toSummary(exercise) : null }
        }),
    })),
  }
}

export async function createProgram(userId: string, input: ProgramInput) {
  const id = randomUUID()
  const ts = now()
  await db.batch(
    [
      {
        sql: `INSERT INTO programs (id, user_id, name, description, goal, template_id, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          id,
          userId,
          input.name,
          input.description,
          input.goal ?? null,
          input.templateId ?? null,
          ts,
          ts,
        ],
      },
      ...insertDays(id, input.days),
    ],
    'write',
  )
  return (await getProgram(userId, id))!
}

/** Replaces the program's name, description and all of its days/exercises. */
export async function replaceProgram(userId: string, id: string, input: ProgramInput) {
  await db.batch(
    [
      {
        sql: `UPDATE programs SET name = ?, description = ?, updated_at = ?
              WHERE id = ? AND user_id = ?`,
        args: [input.name, input.description, now(), id, userId],
      },
      ...deleteDays(id),
      ...insertDays(id, input.days),
    ],
    'write',
  )
  return getProgram(userId, id)
}

export async function deleteProgram(id: string) {
  await db.batch(
    [...deleteDays(id), { sql: 'DELETE FROM programs WHERE id = ?', args: [id] }],
    'write',
  )
}
