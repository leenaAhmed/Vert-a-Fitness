import type { Goal } from '../users/users.repository.js'

export interface TemplateExercise {
  exerciseId: string
  notes: string
}

export interface ProgramTemplate {
  id: string
  goal: Goal
  name: string
  description: string
  days: { name: string; exercises: TemplateExercise[] }[]
}

// Exercise ids refer to server/data/exercises.json (checked at startup).
const ex = (exerciseId: string, notes: string): TemplateExercise => ({ exerciseId, notes })

export const templates: ProgramTemplate[] = [
  {
    id: 'muscle-ppl',
    goal: 'build_muscle',
    name: 'Push / Pull / Legs',
    description:
      'Three days a week. Each muscle group gets a focused session with moderate weight and 8–15 reps.',
    days: [
      {
        name: 'Push — chest, shoulders, triceps',
        exercises: [
          ex('0025', '4 sets × 8–10 reps, rest 90 s'),
          ex('0314', '3 sets × 10–12 reps, rest 75 s'),
          ex('0405', '3 sets × 10 reps, rest 75 s'),
          ex('0334', '3 sets × 12–15 reps, rest 60 s'),
          ex('0241', '3 sets × 12 reps, rest 60 s'),
        ],
      },
      {
        name: 'Pull — back, biceps',
        exercises: [
          ex('0652', '4 sets × 6–10 reps, rest 90 s'),
          ex('0027', '4 sets × 8–10 reps, rest 90 s'),
          ex('0861', '3 sets × 10–12 reps, rest 75 s'),
          ex('0378', '3 sets × 15 reps, rest 60 s'),
          ex('0294', '3 sets × 10–12 reps, rest 60 s'),
          ex('0313', '3 sets × 12 reps, rest 60 s'),
        ],
      },
      {
        name: 'Legs — quads, hamstrings, calves',
        exercises: [
          ex('0043', '4 sets × 8 reps, rest 2 min'),
          ex('0085', '3 sets × 10 reps, rest 90 s'),
          ex('0739', '3 sets × 12 reps, rest 90 s'),
          ex('0599', '3 sets × 12 reps, rest 60 s'),
          ex('0585', '3 sets × 12–15 reps, rest 60 s'),
          ex('0594', '4 sets × 15 reps, rest 45 s'),
        ],
      },
    ],
  },
  {
    id: 'strength-5x5',
    goal: 'get_stronger',
    name: 'Strength A / B',
    description:
      'Alternate days A and B, three times a week. Heavy compound lifts for 5 reps; add a little weight each week.',
    days: [
      {
        name: 'Day A',
        exercises: [
          ex('0043', '5 sets × 5 reps, rest 3 min'),
          ex('0025', '5 sets × 5 reps, rest 3 min'),
          ex('0027', '5 sets × 5 reps, rest 2 min'),
          ex('0472', '3 sets × 10 reps, rest 60 s'),
        ],
      },
      {
        name: 'Day B',
        exercises: [
          ex('0043', '5 sets × 5 reps, rest 3 min'),
          ex('0091', '5 sets × 5 reps, rest 2–3 min'),
          ex('0032', '1 heavy set × 5 reps after warm-up sets, rest 3 min'),
          ex('1326', '3 sets × as many reps as possible, rest 2 min'),
        ],
      },
    ],
  },
  {
    id: 'fatloss-circuits',
    goal: 'lose_weight',
    name: 'Fat-burn circuits',
    description:
      'Three days a week. Move from one exercise to the next with little rest to keep your heart rate up.',
    days: [
      {
        name: 'Full-body circuit',
        exercises: [
          ex('1760', '3 rounds × 15 reps, rest 30 s'),
          ex('0662', '3 rounds × 12 reps, rest 30 s'),
          ex('0549', '3 rounds × 20 reps, rest 30 s'),
          ex('0499', '3 rounds × 10 reps, rest 30 s'),
          ex('0630', '3 rounds × 40 s, rest 20 s'),
          ex('1160', '3 rounds × 10 reps, rest 60 s'),
        ],
      },
      {
        name: 'Cardio and core',
        exercises: [
          ex('0685', '20 min at an easy, steady pace'),
          ex('2612', '5 × 1 min, rest 30 s'),
          ex('0276', '3 sets × 12 reps, rest 30 s'),
          ex('0687', '3 sets × 20 reps, rest 30 s'),
          ex('2135', '3 sets × 45 s hold, rest 30 s'),
        ],
      },
      {
        name: 'Legs and upper body',
        exercises: [
          ex('1460', '3 sets × 12 reps each leg, rest 45 s'),
          ex('0289', '3 sets × 12 reps, rest 45 s'),
          ex('0292', '3 sets × 12 reps each arm, rest 45 s'),
          ex('0431', '3 sets × 10 reps each leg, rest 45 s'),
          ex('0514', '3 sets × 15 reps, rest 60 s'),
        ],
      },
    ],
  },
  {
    id: 'fit-fullbody',
    goal: 'stay_fit',
    name: 'Full-body basics',
    description:
      'Two or three days a week, alternating A and B. Simple dumbbell and bodyweight moves for overall fitness.',
    days: [
      {
        name: 'Day A',
        exercises: [
          ex('0662', '3 sets × 10–15 reps, rest 60 s'),
          ex('1760', '3 sets × 12 reps, rest 60 s'),
          ex('0292', '3 sets × 12 reps each arm, rest 60 s'),
          ex('0426', '3 sets × 10 reps, rest 60 s'),
          ex('0276', '3 sets × 10 reps, rest 45 s'),
        ],
      },
      {
        name: 'Day B',
        exercises: [
          ex('1459', '3 sets × 12 reps, rest 60 s'),
          ex('0336', '3 sets × 10 reps each leg, rest 60 s'),
          ex('0499', '3 sets × 10 reps, rest 60 s'),
          ex('0294', '3 sets × 12 reps, rest 45 s'),
          ex('0687', '3 sets × 20 reps, rest 45 s'),
          ex('2612', '5 min steady'),
        ],
      },
    ],
  },
]

export const getTemplate = (id: string) => templates.find((t) => t.id === id) ?? null
