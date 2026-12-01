import { randomUUID } from 'node:crypto'
import type { Row } from '@libsql/client'
import { db, first, now } from '../../lib/db.js'

export const GENDERS = ['male', 'female'] as const
export const GOALS = ['lose_weight', 'build_muscle', 'get_stronger', 'stay_fit'] as const

export type Gender = (typeof GENDERS)[number]
export type Goal = (typeof GOALS)[number]

export interface UserRecord {
  id: string
  email: string
  passwordHash: string
  name: string
  gender: Gender | null
  heightCm: number | null
  weightKg: number | null
  goal: Goal | null
  createdAt: string
}

export interface ProfileInput {
  name: string
  gender: Gender
  heightCm: number
  weightKg: number
  goal: Goal
}

const toUser = (r: Row): UserRecord => ({
  id: String(r.id),
  email: String(r.email),
  passwordHash: String(r.password_hash),
  name: String(r.name),
  gender: (r.gender as Gender | null) ?? null,
  heightCm: r.height_cm === null ? null : Number(r.height_cm),
  weightKg: r.weight_kg === null ? null : Number(r.weight_kg),
  goal: (r.goal as Goal | null) ?? null,
  createdAt: String(r.created_at),
})

/** The user as sent to the client (no password hash). */
export function toPublicUser(u: UserRecord) {
  const { passwordHash: _omit, ...rest } = u
  return {
    ...rest,
    profileComplete: Boolean(u.gender && u.heightCm && u.weightKg && u.goal),
  }
}

export const findUserById = (id: string) =>
  first({ sql: 'SELECT * FROM users WHERE id = ?', args: [id] }, toUser)

export const findUserByEmail = (email: string) =>
  first({ sql: 'SELECT * FROM users WHERE email = ?', args: [email] }, toUser)

export async function createUser(input: { email: string; name: string; passwordHash: string }) {
  const id = randomUUID()
  await db.execute({
    sql: 'INSERT INTO users (id, email, password_hash, name, created_at) VALUES (?, ?, ?, ?, ?)',
    args: [id, input.email, input.passwordHash, input.name, now()],
  })
  return (await findUserById(id))!
}

/** Saves the profile and, if the weight changed, records it in the weight history. */
export async function updateProfile(user: UserRecord, input: ProfileInput) {
  const stmts = [
    {
      sql: `UPDATE users SET name = ?, gender = ?, height_cm = ?, weight_kg = ?, goal = ? WHERE id = ?`,
      args: [input.name, input.gender, input.heightCm, input.weightKg, input.goal, user.id],
    },
  ]
  if (user.weightKg !== input.weightKg) {
    stmts.push({
      sql: 'INSERT INTO weight_logs (user_id, weight_kg, logged_at) VALUES (?, ?, ?)',
      args: [user.id, input.weightKg, now()],
    })
  }
  await db.batch(stmts, 'write')
  return (await findUserById(user.id))!
}

export async function logWeight(userId: string, weightKg: number) {
  await db.batch(
    [
      { sql: 'UPDATE users SET weight_kg = ? WHERE id = ?', args: [weightKg, userId] },
      {
        sql: 'INSERT INTO weight_logs (user_id, weight_kg, logged_at) VALUES (?, ?, ?)',
        args: [userId, weightKg, now()],
      },
    ],
    'write',
  )
}

export async function listWeightLogs(userId: string) {
  const result = await db.execute({
    sql: 'SELECT weight_kg, logged_at FROM weight_logs WHERE user_id = ? ORDER BY logged_at',
    args: [userId],
  })
  return result.rows.map((r) => ({ weightKg: Number(r.weight_kg), loggedAt: String(r.logged_at) }))
}
