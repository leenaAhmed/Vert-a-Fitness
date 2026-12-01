import 'dotenv/config'

const isProd = process.env.NODE_ENV === 'production'

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (secret) return secret
  if (isProd) throw new Error('JWT_SECRET must be set in production')
  console.warn('[env] JWT_SECRET is not set, using an insecure development secret')
  return 'dev-only-insecure-secret'
}

export const env = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  // file:… for a local SQLite file, or libsql://… for a hosted Turso database
  databaseUrl: process.env.DATABASE_URL ?? 'file:data/gym.db',
  databaseAuthToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  jwtSecret: jwtSecret(),
  // Exercise GIFs/images (© Gym visual) are loaded from here at runtime.
  exerciseMediaBaseUrl:
    process.env.EXERCISE_MEDIA_BASE_URL ??
    'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/',
}
