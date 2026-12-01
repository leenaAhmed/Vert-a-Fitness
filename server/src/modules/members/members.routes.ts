import { Router } from 'express'
import { listMembers } from './members.controller.js'

const router = Router()

router.get('/', listMembers)

export default router
