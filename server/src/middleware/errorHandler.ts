import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { HttpError } from '../lib/http.js'

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: 'Not found' })
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message })
    return
  }
  if (err instanceof ZodError) {
    const issue = err.issues[0]
    const field = issue?.path.join('.')
    res.status(400).json({
      message: field ? `${field}: ${issue.message}` : (issue?.message ?? 'Invalid input'),
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    })
    return
  }
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
}
