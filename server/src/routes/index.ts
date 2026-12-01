import { Router } from 'express'
import authRoutes from '../modules/auth/auth.routes.js'
import exercisesRoutes from '../modules/exercises/exercises.routes.js'
import profileRoutes from '../modules/profile/profile.routes.js'
import programsRoutes from '../modules/programs/programs.routes.js'
import statsRoutes from '../modules/stats/stats.routes.js'
import workoutsRoutes from '../modules/workouts/workouts.routes.js'

const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

router.use('/auth', authRoutes)
router.use('/profile', profileRoutes)
router.use('/exercises', exercisesRoutes)
router.use('/programs', programsRoutes)
router.use('/workouts', workoutsRoutes)
router.use('/stats', statsRoutes)

export default router
