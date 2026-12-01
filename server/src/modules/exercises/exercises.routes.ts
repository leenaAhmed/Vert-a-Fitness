import { Router } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../../lib/http.js'
import {
  MEDIA_ATTRIBUTION,
  exercises,
  filterOptions,
  getExercise,
  toSummary,
} from './exercises.data.js'

const querySchema = z.object({
  q: z.string().trim().optional(),
  bodyPart: z.string().optional(),
  equipment: z.string().optional(),
  target: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  offset: z.coerce.number().int().min(0).default(0),
})

const router = Router()

router.get('/', (req, res) => {
  const { q, bodyPart, equipment, target, limit, offset } = parse(querySchema, req.query)
  const words = q ? q.toLowerCase().split(/\s+/) : []

  const matches = exercises.filter(
    (e) =>
      (!bodyPart || e.bodyPart === bodyPart) &&
      (!equipment || e.equipment === equipment) &&
      (!target || e.target === target) &&
      words.every((w) => e.name.includes(w) || e.target.includes(w)),
  )

  res.json({
    total: matches.length,
    items: matches.slice(offset, offset + limit).map(toSummary),
    attribution: MEDIA_ATTRIBUTION,
  })
})

router.get('/filters', (_req, res) => {
  res.json(filterOptions)
})

router.get('/:id', (req, res) => {
  const exercise = getExercise(req.params.id)
  if (!exercise) throw new HttpError(404, 'Exercise not found')
  res.json({ ...exercise, attribution: MEDIA_ATTRIBUTION })
})

export default router
