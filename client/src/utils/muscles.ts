/** Regions drawn on the body diagram. */
export type Region =
  | 'chest'
  | 'delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'adductors'
  | 'glutes'
  | 'hamstrings'
  | 'calves'
  | 'traps'
  | 'upperBack'
  | 'lats'
  | 'lowerBack'

// Muscle names used by the exercise dataset (targets and secondary muscles).
const NAME_TO_REGION: Record<string, Region> = {
  pectorals: 'chest',
  chest: 'chest',
  'upper chest': 'chest',
  delts: 'delts',
  deltoids: 'delts',
  shoulders: 'delts',
  'rear deltoids': 'delts',
  'rotator cuff': 'delts',
  biceps: 'biceps',
  brachialis: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  wrists: 'forearms',
  'wrist flexors': 'forearms',
  'wrist extensors': 'forearms',
  'grip muscles': 'forearms',
  hands: 'forearms',
  abs: 'abs',
  abdominals: 'abs',
  'lower abs': 'abs',
  core: 'abs',
  obliques: 'obliques',
  'serratus anterior': 'obliques',
  quads: 'quads',
  quadriceps: 'quads',
  'hip flexors': 'quads',
  adductors: 'adductors',
  'inner thighs': 'adductors',
  groin: 'adductors',
  glutes: 'glutes',
  abductors: 'glutes',
  hamstrings: 'hamstrings',
  calves: 'calves',
  soleus: 'calves',
  shins: 'calves',
  ankles: 'calves',
  'ankle stabilizers': 'calves',
  feet: 'calves',
  traps: 'traps',
  trapezius: 'traps',
  'levator scapulae': 'traps',
  sternocleidomastoid: 'traps',
  'upper back': 'upperBack',
  rhomboids: 'upperBack',
  back: 'upperBack',
  lats: 'lats',
  'latissimus dorsi': 'lats',
  'lower back': 'lowerBack',
  spine: 'lowerBack',
}

/** 2 = main muscle worked, 1 = also worked. */
export function muscleLevels(primary: string[], secondary: string[]) {
  const levels = new Map<Region, 1 | 2>()
  for (const name of secondary) {
    const region = NAME_TO_REGION[name.toLowerCase()]
    if (region && !levels.has(region)) levels.set(region, 1)
  }
  for (const name of primary) {
    const region = NAME_TO_REGION[name.toLowerCase()]
    if (region) levels.set(region, 2)
  }
  return levels
}
