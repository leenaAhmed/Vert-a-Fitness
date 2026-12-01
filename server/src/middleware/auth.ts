import type { NextFunction, Request, Response } from 'express'
import { verifyToken, AUTH_COOKIE } from '../modules/auth/auth.service.js'
import { HttpError } from '../lib/http.js'

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[AUTH_COOKIE]
  const userId = token ? verifyToken(token) : null
  if (!userId) throw new HttpError(401, 'Please sign in')
  req.userId = userId
  next()
}

/** The signed-in user's id. Only call this in handlers behind requireAuth. */
export function currentUserId(req: Request): string {
  if (!req.userId) throw new HttpError(401, 'Please sign in')
  return req.userId
}
