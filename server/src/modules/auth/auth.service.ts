import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { CookieOptions } from 'express'
import { env } from '../../config/env.js'

export const AUTH_COOKIE = 'gym_token'
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

export const hashPassword = (password: string) => bcrypt.hash(password, 10)
export const checkPassword = (password: string, hash: string) => bcrypt.compare(password, hash)

export const signToken = (userId: string) =>
  jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: TOKEN_TTL_SECONDS })

/** Returns the user id from a valid token, or null. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.jwtSecret)
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

export const authCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProd,
  maxAge: TOKEN_TTL_SECONDS * 1000,
  path: '/',
}
