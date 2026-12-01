// Builds server/data/exercises.json from the hasaneyldrm/exercises-dataset repo.
//
//   node scripts/import-exercises.mjs                 # download from GitHub
//   node scripts/import-exercises.mjs path/to/exercises.json   # use a local copy
//
// Only the English instructions and the fields the app uses are kept, which
// shrinks the file from ~17 MB to under 1 MB. The media (GIFs/images) is NOT
// copied: it is © Gym visual and is loaded from the dataset repo at runtime.
import { readFile, writeFile } from 'node:fs/promises'

const SOURCE_URL =
  'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json'
const OUT = new URL('../data/exercises.json', import.meta.url)

const localPath = process.argv[2]
const raw = localPath
  ? JSON.parse(await readFile(localPath, 'utf8'))
  : await fetch(SOURCE_URL).then((r) => {
      if (!r.ok) throw new Error(`Download failed: ${r.status}`)
      return r.json()
    })

// Some names contain a broken degree sign ("45в°"), fix it.
const cleanName = (name) => name.replace(/в°/g, '°').trim()

const exercises = raw.map((x) => ({
  id: x.id,
  name: cleanName(x.name),
  bodyPart: x.body_part,
  target: x.target,
  equipment: x.equipment,
  secondaryMuscles: x.secondary_muscles ?? [],
  steps: x.instruction_steps?.en ?? [],
  image: x.image,
  gif: x.gif_url,
}))

exercises.sort((a, b) => a.name.localeCompare(b.name))
await writeFile(OUT, JSON.stringify(exercises))
console.log(`Wrote ${exercises.length} exercises to ${OUT.pathname}`)
