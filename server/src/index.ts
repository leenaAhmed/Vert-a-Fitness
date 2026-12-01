import app from './app.js'
import { env } from './config/env.js'
import { initDb } from './lib/db.js'
import { getExercise } from './modules/exercises/exercises.data.js'
import { templates } from './modules/programs/templates.js'

await initDb()

for (const t of templates) {
  for (const day of t.days) {
    for (const e of day.exercises) {
      if (!getExercise(e.exerciseId)) {
        console.warn(`[templates] ${t.id} / ${day.name}: unknown exercise ${e.exerciseId}`)
      }
    }
  }
}

app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`)
})
