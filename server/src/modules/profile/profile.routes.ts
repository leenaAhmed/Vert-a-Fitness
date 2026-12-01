import { Router, type Request } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../../lib/http.js'
import { currentUserId, requireAuth } from '../../middleware/auth.js'
import {
  GENDERS,
  GOALS,
  findUserById,
  listWeightLogs,
  logWeight,
  toPublicUser,
  updateProfile,
} from '../users/users.repository.js'

const weightKg = z.number().min(30, 'Weight must be at least 30 kg').max(300, 'Weight must be at most 300 kg')

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  gender: z.enum(GENDERS),
  heightCm: z.number().min(100, 'Height must be at least 100 cm').max(250, 'Height must be at most 250 cm'),
  weightKg,
  goal: z.enum(GOALS),
})

async function loadUser(req: Request) {
  const user = await findUserById(currentUserId(req))
  if (!user) throw new HttpError(401, 'Please sign in')
  return user
}

const router = Router()
router.use(requireAuth)

router.get('/', async (req, res) => {
  res.json(toPublicUser(await loadUser(req)))
})

router.put('/', async (req, res) => {
  const user = await loadUser(req)
  const input = parse(profileSchema, req.body)
  res.json(toPublicUser(await updateProfile(user, input)))
})

router.get('/weight', async (req, res) => {
  res.json(await listWeightLogs(currentUserId(req)))
})

router.post('/weight', async (req, res) => {
  const input = parse(z.object({ weightKg }), req.body)
  await logWeight(currentUserId(req), input.weightKg)
  res.status(201).json(toPublicUser(await loadUser(req)))
})

export default router
