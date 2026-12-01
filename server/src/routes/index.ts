import { Router } from 'express'
import membersRoutes from '../modules/members/members.routes.js'

const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

router.use('/members', membersRoutes)

export default router
