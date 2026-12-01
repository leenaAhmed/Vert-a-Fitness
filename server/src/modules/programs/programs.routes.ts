import { Router, type Request } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../../lib/http.js'
import { currentUserId, requireAuth } from '../../middleware/auth.js'
import { getExercise, toSummary } from '../exercises/exercises.data.js'
import { GOALS } from '../users/users.repository.js'
import {
  createProgram,
  deleteProgram,
  getProgram,
  listPrograms,
  replaceProgram,
} from './programs.repository.js'
import { getTemplate, templates } from './templates.js'

const programSchema = z.object({
  name: z.string().trim().min(1, 'Program name is required').max(80),
  description: z.string().trim().max(500).default(''),
  days: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Day name is required').max(80),
        exercises: z
          .array(
            z.object({
              exerciseId: z.string().refine((id) => getExercise(id), 'Unknown exercise'),
              notes: z.string().trim().max(200).default(''),
            }),
          )
          .max(30, 'A day can have at most 30 exercises'),
      }),
    )
    .min(1, 'Add at least one day')
    .max(7, 'A program can have at most 7 days'),
})

async function loadProgram(req: Request) {
  const program = await getProgram(currentUserId(req), String(req.params.id))
  if (!program) throw new HttpError(404, 'Program not found')
  return program
}

const router = Router()
router.use(requireAuth)

/** Ready-made programs, optionally filtered by goal, with exercise details filled in. */
router.get('/templates', (req, res) => {
  const { goal } = parse(z.object({ goal: z.enum(GOALS).optional() }), req.query)
  res.json(
    templates
      .filter((t) => !goal || t.goal === goal)
      .map((t) => ({
        ...t,
        days: t.days.map((day) => ({
          ...day,
          exercises: day.exercises.map((e) => {
            const exercise = getExercise(e.exerciseId)
            return { ...e, exercise: exercise ? toSummary(exercise) : null }
          }),
        })),
      })),
  )
})

/** Copies a ready-made program into the user's programs so they can edit it. */
router.post('/from-template/:templateId', async (req, res) => {
  const template = getTemplate(req.params.templateId)
  if (!template) throw new HttpError(404, 'Template not found')
  const program = await createProgram(currentUserId(req), {
    name: template.name,
    description: template.description,
    goal: template.goal,
    templateId: template.id,
    days: template.days,
  })
  res.status(201).json(program)
})

/** The user's programs with days and exercises (for the Training screen). */
router.get('/', async (req, res) => {
  const userId = currentUserId(req)
  const summaries = await listPrograms(userId)
  const programs = await Promise.all(summaries.map((p) => getProgram(userId, p.id)))
  res.json(programs.filter(Boolean))
})

router.post('/', async (req, res) => {
  const input = parse(programSchema, req.body)
  res.status(201).json(await createProgram(currentUserId(req), input))
})

router.get('/:id', async (req, res) => {
  res.json(await loadProgram(req))
})

router.put('/:id', async (req, res) => {
  const program = await loadProgram(req)
  const input = parse(programSchema, req.body)
  res.json(await replaceProgram(currentUserId(req), program.id, input))
})

router.delete('/:id', async (req, res) => {
  const program = await loadProgram(req)
  await deleteProgram(program.id)
  res.status(204).end()
})

export default router
