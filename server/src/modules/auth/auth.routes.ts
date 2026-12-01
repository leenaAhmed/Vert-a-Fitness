import { Router, type Response } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../../lib/http.js'
import { currentUserId, requireAuth } from '../../middleware/auth.js'
import {
  createUser,
  findUserByEmail,
  findUserById,
  toPublicUser,
} from '../users/users.repository.js'
import {
  AUTH_COOKIE,
  authCookieOptions,
  checkPassword,
  hashPassword,
  signToken,
} from './auth.service.js'

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'))

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
})

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

const signIn = (res: Response, userId: string) =>
  res.cookie(AUTH_COOKIE, signToken(userId), authCookieOptions)

const router = Router()

router.post('/register', async (req, res) => {
  const input = parse(registerSchema, req.body)
  if (await findUserByEmail(input.email)) {
    throw new HttpError(409, 'An account with this email already exists')
  }
  const user = await createUser({
    email: input.email,
    name: input.name,
    passwordHash: await hashPassword(input.password),
  })
  signIn(res, user.id).status(201).json(toPublicUser(user))
})

router.post('/login', async (req, res) => {
  const input = parse(loginSchema, req.body)
  const user = await findUserByEmail(input.email)
  if (!user || !(await checkPassword(input.password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect')
  }
  signIn(res, user.id).json(toPublicUser(user))
})

router.post('/logout', (_req, res) => {
  const { maxAge: _maxAge, ...options } = authCookieOptions
  res.clearCookie(AUTH_COOKIE, options).status(204).end()
})

router.get('/me', requireAuth, async (req, res) => {
  const user = await findUserById(currentUserId(req))
  if (!user) throw new HttpError(401, 'Please sign in')
  res.json(toPublicUser(user))
})

export default router
